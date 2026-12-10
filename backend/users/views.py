from django.contrib.auth import login as login_now, logout as logout_now, authenticate
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .serializers import RegisterSerializer, LoginSerializer, UserSerializer
from django.views.decorators.csrf import ensure_csrf_cookie
from django.http import JsonResponse

@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        login_now(request, user)
        return Response(UserSerializer(user).data, status=201) #http.StatusCREATED
    return Response(serializer.errors, status=400) #http.StatusBadRequest

@api_view(["POST"])
@permission_classes([AllowAny])
def login(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = authenticate(request, username=serializer.validated_data["username"], password=serializer.validated_data["password"],)
        if user is None:
            return Response({"detail": "Invalid credentials"}, status=400)
        login_now(request, user)
        return Response(UserSerializer(user).data)
    return Response(serializer.errors, status=400)

@api_view(["POST"])
def logout(request):
    logout_now(request)
    return Response(status=204) #http.StatusNoContent

@api_view(["GET"]) # react will ask, am I logged in?
def me_view(request):
    return Response(UserSerializer(request.user).data)


@ensure_csrf_cookie
def csrf_view(request):
    return JsonResponse({"ok": True})