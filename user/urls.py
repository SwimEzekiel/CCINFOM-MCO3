from django.urls import path

from . import views

urlpatterns = [
	path("", views.index, name="index") # root (we probably won't need another for user)
]
