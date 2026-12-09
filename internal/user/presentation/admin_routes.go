package presentation

import (
	"go.laravel.com/auth"
	"go.laravel.com/routing"

	rolepresentation "app/internal/role/presentation"
)

func RegisterAdminRoutes(route *routing.Router) {
	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Middleware(rolepresentation.RequireSuperadmin{}).Group(func(route *routing.Router) {
			route.Get("/admin/users", AdminUsersIndex)
			route.Put("/admin/users/{user}/role", AdminAssignRole)
			route.Delete("/admin/users/{user}", AdminUsersDestroy)
		})
	})
}
