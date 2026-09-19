from django.shortcuts import render, HttpResponse

# Create your views here.
def index(request):
	return HttpResponse(b"Helo king, you're at the root")
