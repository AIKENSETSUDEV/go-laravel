package presentation

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/internal/user/domain"
	"app/services"
)

func Dashboard(r *web.Request) *web.Response {
	user := auth.User[domain.User](r)
	if user == nil {
		return web.Abort(http.StatusUnauthorized)
	}

	settings, err := services.From(r).SystemSettings.Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Dashboard", inertia.Props{
		"user":     user,
		"settings": settings,
	})
}
