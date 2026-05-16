from django.urls import path
from .views import (
    GoogleLoginView, GitHubLoginView, CurrentUserView, LogoutView,
    WorkspaceListCreateView, EventIngestView, DashboardSummaryView, TimeSeriesDataView
)

urlpatterns = [
    # Auth
    path('auth/google/', GoogleLoginView.as_view(), name='google-login'),
    path('auth/github/', GitHubLoginView.as_view(), name='github-login'),
    path('auth/me/', CurrentUserView.as_view(), name='current-user'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),
    
    # Workspaces
    path('workspaces/', WorkspaceListCreateView.as_view(), name='workspace-list-create'),
    
    # Analytics (Multi-tenant)
    path('w/<slug:workspace_slug>/events/', EventIngestView.as_view(), name='event-ingest'),
    path('w/<slug:workspace_slug>/dashboard/summary/', DashboardSummaryView.as_view(), name='dashboard-summary'),
    path('w/<slug:workspace_slug>/dashboard/timeseries/', TimeSeriesDataView.as_view(), name='dashboard-timeseries'),
]
