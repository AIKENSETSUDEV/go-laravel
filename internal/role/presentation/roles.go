package presentation

import (
	"errors"

	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/internal/role/application"
	"app/internal/role/domain"
	userdomain "app/internal/user/domain"
	"app/services"
)

type RoleFilters struct {
	Page   int    `json:"page"`
	Search string `json:"search"`
	Type   string `json:"type"`
}

func (f *RoleFilters) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Search, rule.Max(100)),
		rule.Field(&f.Type, rule.In("system", "custom")),
	)
}

type CreateRoleForm struct {
	Name        string `json:"name"`
	Slug        string `json:"slug"`
	Description string `json:"description"`
}

func (f *CreateRoleForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Slug, rule.Required, rule.Regex(`^[a-z0-9]+(?:-[a-z0-9]+)*$`), rule.Max(100)),
		rule.Field(&f.Description, rule.Max(1000)),
	)
}

type UpdateRoleForm struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

func (f *UpdateRoleForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Description, rule.Max(1000)),
	)
}

func Index(r *web.Request) *web.Response {
	filters, err := r.Query[RoleFilters]()
	if err != nil {
		return web.Fail(err)
	}

	roles, err := services.From(r).Roles.ListPage(r, filters.Page, filters.Search, filters.Type)
	if err != nil {
		return web.Fail(err)
	}

	user := auth.User[userdomain.User](r)
	return inertia.Render("Admin/Roles", inertia.Props{
		"roles": roles,
		"user":  user,
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[CreateRoleForm]()
	if err != nil {
		return web.Fail(err)
	}

	_, err = services.From(r).Roles.Create(r, application.RoleInput{
		Name:        form.Name,
		Slug:        form.Slug,
		Description: form.Description,
	})
	if errors.Is(err, domain.ErrRoleSlugTaken) || errors.Is(err, domain.ErrReservedRoleSlug) ||
		errors.Is(err, domain.ErrInvalidRoleSlug) {
		return web.Invalid("slug", "Choose an available, non-reserved role slug.")
	}
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Role created.")
	return web.Redirect("/admin/roles")
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[UpdateRoleForm]()
	if err != nil {
		return web.Fail(err)
	}

	id, err := r.PathInt("role")
	if err != nil {
		return web.Fail(err)
	}

	_, err = services.From(r).Roles.Update(r, id, application.RoleInput{
		Name:        form.Name,
		Description: form.Description,
	})
	if errors.Is(err, domain.ErrRoleNotFound) {
		return web.Abort(404)
	}
	if errors.Is(err, domain.ErrSystemRole) {
		return web.Invalid("role", "System roles cannot be edited.")
	}
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Role updated.")
	return web.Redirect("/admin/roles")
}

func Destroy(r *web.Request) *web.Response {
	id, err := r.PathInt("role")
	if err != nil {
		return web.Fail(err)
	}

	err = services.From(r).Roles.Delete(r, id)
	if errors.Is(err, domain.ErrRoleNotFound) {
		return web.Abort(404)
	}
	if errors.Is(err, domain.ErrSystemRole) {
		return web.Invalid("role", "System roles cannot be deleted.")
	}
	if errors.Is(err, domain.ErrRoleHasUsers) {
		return web.Invalid("role", "Reassign users before deleting this role.")
	}
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Role deleted.")
	return web.Redirect("/admin/roles")
}
