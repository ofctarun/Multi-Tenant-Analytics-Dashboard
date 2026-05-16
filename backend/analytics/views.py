from django.shortcuts import get_object_or_404
from django.utils.text import slugify
from django.contrib.auth import login, logout, get_user_model
from django.utils import timezone
from django.core.cache import cache
from django.db.models import Count, F
from django.db.models.functions import TruncDate

from rest_framework import status, generics, permissions
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Workspace, WorkspaceMembership, Event, OAuthConnection
from .serializers import UserSerializer, WorkspaceSerializer, EventSerializer
from .oauth import GoogleOAuth, GitHubOAuth
from .permissions import IsWorkspaceMember

User = get_user_model()

# --- Authentication Views ---

class GoogleLoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        code = request.data.get('code')
        if not code:
            return Response({"error": "Code is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            tokens = GoogleOAuth.get_tokens(code)
            user_info = GoogleOAuth.get_user_info(tokens['access_token'])
            
            email = user_info['email']
            user, created = User.objects.get_or_create(
                email=email,
                defaults={
                    'username': email,
                    'first_name': user_info.get('given_name', ''),
                    'last_name': user_info.get('family_name', ''),
                    'avatar_url': user_info.get('picture'),
                    'provider': 'google',
                    'provider_user_id': user_info['sub'],
                }
            )
            
            # Save tokens
            OAuthConnection.objects.update_or_create(
                user=user,
                defaults={
                    'provider': 'google',
                    'access_token': tokens['access_token'],
                    'refresh_token': tokens.get('refresh_token'),
                    'expires_at': timezone.now() + timezone.timedelta(seconds=tokens.get('expires_in', 3600)),
                }
            )
            
            login(request, user)
            return Response(UserSerializer(user).data)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class GitHubLoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        code = request.data.get('code')
        if not code:
            return Response({"error": "Code is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            tokens = GitHubOAuth.get_tokens(code)
            user_info = GitHubOAuth.get_user_info(tokens['access_token'])
            
            email = user_info.get('email') or f"{user_info['login']}@github.com"
            user, created = User.objects.get_or_create(
                email=email,
                defaults={
                    'username': user_info['login'],
                    'first_name': user_info.get('name', ''),
                    'avatar_url': user_info.get('avatar_url'),
                    'provider': 'github',
                    'provider_user_id': str(user_info['id']),
                }
            )
            
            # Save tokens
            OAuthConnection.objects.update_or_create(
                user=user,
                defaults={
                    'provider': 'github',
                    'access_token': tokens['access_token'],
                    'refresh_token': tokens.get('refresh_token'),
                }
            )
            
            login(request, user)
            return Response(UserSerializer(user).data)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class CurrentUserView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)

class LogoutView(APIView):
    def post(self, request):
        logout(request)
        return Response(status=status.HTTP_204_NO_CONTENT)

# --- Workspace Views ---

class WorkspaceListCreateView(generics.ListCreateAPIView):
    serializer_class = WorkspaceSerializer

    def get_queryset(self):
        return Workspace.objects.filter(memberships__user=self.request.user)

    def perform_create(self, serializer):
        workspace = serializer.save(owner=self.request.user, slug=slugify(serializer.validated_data['name']))
        WorkspaceMembership.objects.create(
            user=self.request.user,
            workspace=workspace,
            role='admin'
        )

# --- Analytics Views ---

class EventIngestView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsWorkspaceMember]

    def post(self, request, workspace_slug):
        workspace = get_object_or_404(Workspace, slug=workspace_slug)
        serializer = EventSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(workspace=workspace)
            # Invalidate cache
            cache.delete(f"workspaces:{workspace.id}:dashboard_summary")
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class DashboardSummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsWorkspaceMember]

    def get(self, request, workspace_slug):
        workspace = get_object_or_404(Workspace, slug=workspace_slug)
        cache_key = f"workspaces:{workspace.id}:dashboard_summary"
        
        cached_data = cache.get(cache_key)
        if cached_data:
            return Response(cached_data)

        # Compute metrics
        total_events = Event.objects.filter(workspace=workspace).count()
        page_views = Event.objects.filter(workspace=workspace, event_name='page_view').count()
        
        # Example aggregation: top pages
        top_pages = (
            Event.objects
            .filter(workspace=workspace, event_name='page_view')
            .values('payload__page')
            .annotate(count=Count('id'))
            .order_by('-count')[:5]
        )

        data = {
            "total_events": total_events,
            "page_views": page_views,
            "top_pages": list(top_pages),
            "generated_at": timezone.now().isoformat()
        }

        cache.set(cache_key, data, timeout=60*15) # 15 minutes
        return Response(data)

class TimeSeriesDataView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsWorkspaceMember]

    def get(self, request, workspace_slug):
        workspace = get_object_or_404(Workspace, slug=workspace_slug)
        days = int(request.query_params.get('period', 7))
        
        start_date = timezone.now() - timezone.timedelta(days=days)
        
        timeseries = (
            Event.objects
            .filter(workspace=workspace, created_at__gte=start_date)
            .annotate(date=TruncDate('created_at'))
            .values('date')
            .annotate(count=Count('id'))
            .order_by('date')
        )

        return Response(list(timeseries))
