from django.shortcuts import render, HttpResponse
from django.template import loader

# Create your views here.
def index(request):
	# send html
	# template = loader.get_template("user/index.html")

	return render(request, "user/index.html")
