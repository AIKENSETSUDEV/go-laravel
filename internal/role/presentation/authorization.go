package presentation

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/web"

	userdomain "app/internal/user/domain"
	"app/services"
)

type RequireSuperadmin struct{}

func (RequireSuperadmin) Handle(r *web.Request, next web.Next) *web.Response {
	user := auth.User[userdomain.User](r)
	if user == nil {
		return web.Abort(http.StatusUnauthorized)
	}

	isSuperadmin, err := services.From(r).Roles.IsSuperadmin(r, user.ID)
	if err != nil {
		return web.Fail(err)
	}
	if !isSuperadmin {
		return web.Abort(http.StatusForbidden)
	}

	return next(r)
}
