from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Workspace, WorkspaceMembership, Event

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'first_name', 'last_name', 'avatar_url', 'provider')

class WorkspaceSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)
    
    class Meta:
        model = Workspace
        fields = ('id', 'name', 'slug', 'owner', 'created_at')
        read_only_fields = ('slug', 'owner', 'created_at')

class WorkspaceMembershipSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    workspace = WorkspaceSerializer(read_only=True)

    class Meta:
        model = WorkspaceMembership
        fields = ('id', 'user', 'workspace', 'role')

class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = ('id', 'workspace', 'event_name', 'payload', 'created_at')
        read_only_fields = ('workspace', 'created_at')
