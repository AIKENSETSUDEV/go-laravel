package presentation

import (
	laravel "go.laravel.com"
	"go.laravel.com/inertia"
	"go.laravel.com/web"
)

func Show(*web.Request) *web.Response {
	return inertia.Render("Welcome", inertia.Props{"laravelVersion": laravel.Version})
}
