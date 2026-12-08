package presentation

import (
	"errors"

	"go.laravel.com/auth"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/internal/user/application"
	"app/internal/user/domain"
	"app/services"
)

type RegisterForm struct {
	Name                 string `json:"name"`
	Email                string `json:"email" transform:"lowercase"`
	Password             string `json:"password"`
	PasswordConfirmation string `json:"password_confirmation"`
}

func (f *RegisterForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password, rule.Confirmed),
	)
}

type LoginForm struct {
	Email    string `json:"email" transform:"lowercase"`
	Password string `json:"password"`
}

func (f *LoginForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Email, rule.Required, rule.Email),
		rule.Field(&f.Password, rule.Required),
	)
}

func LoginPage(*web.Request) *web.Response {
	return inertia.Render("Auth/Login", inertia.Props{})
}

func RegisterPage(*web.Request) *web.Response {
	return inertia.Render("Auth/Register", inertia.Props{})
}

func Register(r *web.Request) *web.Response {
	form, err := r.Validate[RegisterForm]()
	if err != nil {
		return web.Fail(err)
	}

	user, err := services.From(r).User.Register(r, application.RegisterInput{
		Name:     form.Name,
		Email:    form.Email,
		Password: form.Password,
	})
	if errors.Is(err, domain.ErrEmailTaken) {
		return web.Invalid("email", "The email has already been taken.")
	}
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Login(r, user, false); err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{"user": user})
}

func Login(r *web.Request) *web.Response {
	form, err := r.Validate[LoginForm]()
	if err != nil {
		return web.Fail(err)
	}

	user, err := services.From(r).User.Login(r, application.LoginInput{
		Email:    form.Email,
		Password: form.Password,
	})
	if errors.Is(err, domain.ErrInvalidCredentials) {
		return web.Invalid("email", "These credentials do not match our records.")
	}
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Login(r, user, false); err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]any{"user": user})
}

func Logout(r *web.Request) *web.Response {
	if err := auth.Logout(r); err != nil {
		return web.Fail(err)
	}

	return web.JSON(map[string]string{"message": "Logged out."})
}
