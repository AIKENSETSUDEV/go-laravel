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
	SystemName     string `json:"system_name"`
	LogoURL        string `json:"logo_url"`
	ColorPrimary   string `json:"color_primary"`
	ColorSecondary string `json:"color_secondary"`
	ColorTertiary  string `json:"color_tertiary"`
	Timezone       string `json:"timezone"`
}

func (f *SystemSettingsForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.SystemName, rule.Required, rule.Max(255)),
		rule.Field(&f.LogoURL, rule.Required, rule.URLSchemes("http", "https"), rule.Max(255)),
		rule.Field(&f.ColorPrimary, rule.Required, rule.Regex(`(?i)^#[0-9a-f]{6}$`), rule.Max(7)),
		rule.Field(&f.ColorSecondary, rule.Required, rule.Regex(`(?i)^#[0-9a-f]{6}$`), rule.Max(7)),
		rule.Field(&f.ColorTertiary, rule.Required, rule.Regex(`(?i)^#[0-9a-f]{6}$`), rule.Max(7)),
		rule.Field(&f.Timezone, rule.Required, rule.Max(64)),
	)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[SystemSettingsForm]()
	if err != nil {
		return web.Fail(err)
	}

	_, err = services.From(r).SystemSettings.Create(r, application.SystemSettingsInput{
		SystemName:     form.SystemName,
		LogoURL:        form.LogoURL,
		ColorPrimary:   form.ColorPrimary,
		ColorSecondary: form.ColorSecondary,
		ColorTertiary:  form.ColorTertiary,
		Timezone:       form.Timezone,
	})
	if errors.Is(err, domain.ErrSystemSettingsAlreadyExist) {
		return web.Invalid("system_name", "System settings have already been created.")
	}
	if errors.Is(err, domain.ErrInvalidColor) {
		return web.Invalid("color_primary", "Use hex colors like #2F6FED.")
	}
	if errors.Is(err, domain.ErrInvalidTimezone) {
		return web.Invalid("timezone", "Choose a valid IANA timezone.")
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
		SystemName:     form.SystemName,
		LogoURL:        form.LogoURL,
		ColorPrimary:   form.ColorPrimary,
		ColorSecondary: form.ColorSecondary,
		ColorTertiary:  form.ColorTertiary,
		Timezone:       form.Timezone,
	})
	if errors.Is(err, domain.ErrSystemSettingsNotFound) {
		return web.Abort(404)
	}
	if errors.Is(err, domain.ErrInvalidColor) {
		return web.Invalid("color_primary", "Use hex colors like #2F6FED.")
	}
	if errors.Is(err, domain.ErrInvalidTimezone) {
		return web.Invalid("timezone", "Choose a valid IANA timezone.")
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
