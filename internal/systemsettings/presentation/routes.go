package presentation

import (
	"go.laravel.com/auth"
	"go.laravel.com/routing"

	rolepresentation "app/internal/role/presentation"
)

func RegisterRoutes(route *routing.Router) {
	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Middleware(rolepresentation.RequireSuperadmin{}).Group(func(route *routing.Router) {
			route.Post("/system-settings", Store)
			route.Put("/system-settings/{setting}", Update)
			route.Delete("/system-settings/{setting}", Destroy)
		})
	})
}
