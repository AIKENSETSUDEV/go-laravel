package presentation

import (
	"go.laravel.com/auth"
	"go.laravel.com/routing"
)

func RegisterRoutes(route *routing.Router) {
	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Middleware(RequireSuperadmin{}).Group(func(route *routing.Router) {
			route.Get("/admin/roles", Index)
			route.Post("/admin/roles", Store)
			route.Put("/admin/roles/{role}", Update)
			route.Delete("/admin/roles/{role}", Destroy)
		})
	})
}
