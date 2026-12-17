package presentation

import (
	"errors"

	"go.laravel.com/inertia"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/internal/systemsettings/application"
	"app/internal/systemsettings/domain"
	"app/services"
)

type SystemSettingsForm struct {
	SystemName string `json:"system_name"`
	LogoURL    string `json:"logo_url"`
}

func (f *SystemSettingsForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.SystemName, rule.Required, rule.Max(255)),
		rule.Field(&f.LogoURL, rule.Required, rule.URLSchemes("http", "https"), rule.Max(255)),
	)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[SystemSettingsForm]()
	if err != nil {
		return web.Fail(err)
	}

	_, err = services.From(r).SystemSettings.Create(r, application.SystemSettingsInput{
		SystemName: form.SystemName,
		LogoURL:    form.LogoURL,
	})
	if errors.Is(err, domain.ErrSystemSettingsAlreadyExist) {
		return web.Invalid("system_name", "System settings have already been created.")
	}
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "System settings created.")
	return web.Redirect("/dashboard")
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[SystemSettingsForm]()
	if err != nil {
		return web.Fail(err)
	}

	id, err := r.PathInt("setting")
	if err != nil {
		return web.Fail(err)
	}

	_, err = services.From(r).SystemSettings.Update(r, id, application.SystemSettingsInput{
		SystemName: form.SystemName,
		LogoURL:    form.LogoURL,
	})
	if errors.Is(err, domain.ErrSystemSettingsNotFound) {
		return web.Abort(404)
	}
	if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "System settings saved.")
	return web.Redirect("/dashboard")
}

func Destroy(r *web.Request) *web.Response {
	id, err := r.PathInt("setting")
	if err != nil {
		return web.Fail(err)
	}

	if err := services.From(r).SystemSettings.Delete(r, id); errors.Is(err, domain.ErrSystemSettingsNotFound) {
		return web.Abort(404)
	} else if err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "System settings removed.")
	return web.Redirect("/dashboard")
}
