package presentation

import (
	"errors"

	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	roledomain "app/internal/role/domain"
	userdomain "app/internal/user/domain"
	"app/services"
)

type AdminUserFilters struct {
	Page   int    `json:"page"`
	Search string `json:"search"`
	Role   string `json:"role"`
}

func (f *AdminUserFilters) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Search, rule.Max(100)),
		rule.Field(&f.Role, rule.Max(100)),
	)
}

type AssignRoleForm struct {
	Role string `json:"role"`
}

func (f *AssignRoleForm) Rules() validation.Rules {
	return validation.For(f, rule.Field(&f.Role, rule.Required, rule.Max(100)))
}

func AdminUsersIndex(r *web.Request) *web.Response {
	filters, err := r.Query[AdminUserFilters]()
	if err != nil {
		return web.Fail(err)
	}

	users, err := services.From(r).UserAdmin.List(r, filters.Page, filters.Search, filters.Role)
	if err != nil {
		return web.Fail(err)
	}
	roles, err := services.From(r).Roles.List(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Admin/Users", inertia.Props{
		"users": users,
		"roles": roles,
		"user":  auth.User[userdomain.User](r),
	})
}

func AdminAssignRole(r *web.Request) *web.Response {
	form, err := r.Validate[AssignRoleForm]()
	if err != nil {
		return web.Fail(err)
	}

	userID, err := r.PathInt("user")
	if err != nil {
		return web.Fail(err)
	}

	err = services.From(r).Roles.AssignUserRole(r, userID, form.Role)
	if errors.Is(err, roledomain.ErrRoleNotFound) {
		return web.Invalid("role", "Choose an existing role.")
	}
	if errors.Is(err, roledomain.ErrUserNotFound) {
		return web.Abort(404)
	}
	if errors.Is(err, roledomain.ErrLastSuperadmin) {
		return web.Invalid("role", "The last superadmin cannot be demoted.")
	}
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "User role updated.")
	return web.Redirect("/admin/users")
}

func AdminUsersDestroy(r *web.Request) *web.Response {
	userID, err := r.PathInt("user")
	if err != nil {
		return web.Fail(err)
	}

	current := auth.User[userdomain.User](r)
	if current == nil {
		return web.Abort(401)
	}
	if err := services.From(r).UserAdmin.Delete(r, current.ID, userID); errors.Is(err, userdomain.ErrCannotDeleteSelf) {
		return web.Invalid("user", "You cannot delete your own account.")
	} else if errors.Is(err, roledomain.ErrLastSuperadmin) {
		return web.Invalid("user", "The last superadmin cannot be deleted.")
	} else if errors.Is(err, userdomain.ErrUserNotFound) {
		return web.Abort(404)
	} else if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "User deleted.")
	return web.Redirect("/admin/users")
}
