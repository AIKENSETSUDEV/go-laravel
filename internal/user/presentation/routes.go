package presentation

import (
	"go.laravel.com/auth"
	"go.laravel.com/middleware"
	"go.laravel.com/routing"
)

func RegisterRoutes(route *routing.Router) {
	route.Get("/login", LoginPage).
		Name("login").
		Middleware(auth.RedirectIfAuthenticated{})
	route.Get("/register", RegisterPage).
		Middleware(auth.RedirectIfAuthenticated{})

	route.Post("/api/auth/register", Register).
		Middleware(middleware.ThrottlePerMinute(5).WithBucket("register"))
	route.Post("/api/auth/login", Login).
		Middleware(middleware.ThrottlePerMinute(5).WithBucket("login"))

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Get("/dashboard", Dashboard).Name("dashboard")
		route.Post("/api/auth/logout", Logout)
	})
}
