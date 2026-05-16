import requests
from django.conf import settings
from django.core.exceptions import PermissionDenied
import os

class GoogleOAuth:
    TOKEN_URL = "https://oauth2.googleapis.com/token"
    USER_INFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo"

    @classmethod
    def get_tokens(cls, code):
        data = {
            "code": code,
            "client_id": os.getenv("GOOGLE_CLIENT_ID"),
            "client_secret": os.getenv("GOOGLE_CLIENT_SECRET"),
            "redirect_uri": os.getenv("GOOGLE_REDIRECT_URI", "http://localhost:5173/auth/google/callback"),
            "grant_type": "authorization_code",
        }
        response = requests.post(cls.TOKEN_URL, data=data)
        if response.status_code != 200:
            raise PermissionDenied("Failed to get tokens from Google")
        return response.json()

    @classmethod
    def get_user_info(cls, access_token):
        headers = {"Authorization": f"Bearer {access_token}"}
        response = requests.get(cls.USER_INFO_URL, headers=headers)
        if response.status_code != 200:
            raise PermissionDenied("Failed to get user info from Google")
        return response.json()

class GitHubOAuth:
    TOKEN_URL = "https://github.com/login/oauth/access_token"
    USER_INFO_URL = "https://api.github.com/user"

    @classmethod
    def get_tokens(cls, code):
        data = {
            "code": code,
            "client_id": os.getenv("GITHUB_CLIENT_ID"),
            "client_secret": os.getenv("GITHUB_CLIENT_SECRET"),
            "redirect_uri": os.getenv("GITHUB_REDIRECT_URI", "http://localhost:5173/auth/github/callback"),
        }
        headers = {"Accept": "application/json"}
        response = requests.post(cls.TOKEN_URL, data=data, headers=headers)
        if response.status_code != 200:
            raise PermissionDenied("Failed to get tokens from GitHub")
        return response.json()

    @classmethod
    def get_user_info(cls, access_token):
        headers = {"Authorization": f"token {access_token}"}
        response = requests.get(cls.USER_INFO_URL, headers=headers)
        if response.status_code != 200:
            raise PermissionDenied("Failed to get user info from GitHub")
        return response.json()
