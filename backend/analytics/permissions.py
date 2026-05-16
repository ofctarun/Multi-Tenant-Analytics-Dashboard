from rest_framework import permissions
from .models import WorkspaceMembership

class IsWorkspaceMember(permissions.BasePermission):
    def has_permission(self, request, view):
        workspace_slug = view.kwargs.get('workspace_slug')
        if not workspace_slug:
            return False
        
        return WorkspaceMembership.objects.filter(
            user=request.user,
            workspace__slug=workspace_slug
        ).exists()

class IsWorkspaceAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        workspace_slug = view.kwargs.get('workspace_slug')
        if not workspace_slug:
            return False
        
        return WorkspaceMembership.objects.filter(
            user=request.user,
            workspace__slug=workspace_slug,
            role='admin'
        ).exists()
