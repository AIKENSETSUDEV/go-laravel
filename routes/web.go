package routes

import (
	"net/http"

	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	rolepresentation "app/internal/role/presentation"
	systemsettingspresentation "app/internal/systemsettings/presentation"
	userpresentation "app/internal/user/presentation"
	welcomepresentation "app/internal/welcome/presentation"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcomepresentation.Show)
	userpresentation.RegisterRoutes(route)
	rolepresentation.RegisterRoutes(route)
	userpresentation.RegisterAdminRoutes(route)
	systemsettingspresentation.RegisterRoutes(route)

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
