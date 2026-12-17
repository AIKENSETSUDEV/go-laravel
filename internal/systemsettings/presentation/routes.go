package presentation

import (
	"go.laravel.com/auth"
	"go.laravel.com/routing"

	"app/internal/shared/authz"
)

func RegisterRoutes(route *routing.Router) {
	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Middleware(authz.RequireSuperadmin{}).Group(func(route *routing.Router) {
			route.Post("/system-settings", Store)
			route.Put("/system-settings/{setting}", Update)
			route.Delete("/system-settings/{setting}", Destroy)
		})
	})
}
