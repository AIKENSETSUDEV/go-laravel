package presentation

import (
	"go.laravel.com/auth"
	"go.laravel.com/routing"

	"app/internal/shared/authz"
)

func RegisterAdminRoutes(route *routing.Router) {
	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Middleware(authz.RequireSuperadmin{}).Group(func(route *routing.Router) {
			route.Get("/admin/users", AdminUsersIndex)
			route.Put("/admin/users/{user}/role", AdminAssignRole)
			route.Delete("/admin/users/{user}", AdminUsersDestroy)
		})
	})
}
