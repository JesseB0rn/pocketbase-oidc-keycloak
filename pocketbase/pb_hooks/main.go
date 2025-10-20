package main

import (
	"log"

	"github.com/pocketbase/pocketbase"
	"github.com/pocketbase/pocketbase/core"
	"github.com/pocketbase/pocketbase/tools/auth"
)

func main() {
	app := pocketbase.New()

	// Trigger on each OAuth2 sign-in / sign-up request
	app.OnRecordAuthWithOAuth2Request().BindFunc(func(e *core.RecordAuthWithOAuth2RequestEvent) error {
		// Only handle Keycloak OIDC logins
		if e.OAuth2User == nil || e.ProviderName != auth.NameOIDC {
			return nil
		}

		// Log raw data for debugging
		if rawEmail, exists := e.OAuth2User.RawUser["email"]; exists {
			if emailStr, ok := rawEmail.(string); ok {
				log.Printf("email from raw: %s\n", emailStr)
			}
		}

		log.Printf("OAuth2 RawUser data: %+v\n", e.OAuth2User.RawUser)

		// If a linked record already exists (sign-in), update missing fields
		if e.Record != nil {
			if email, ok := e.OAuth2User.RawUser["email"].(string); ok && e.Record.GetString("email") == "" {
				e.Record.SetEmail(email)
				log.Println("Set email to:", email)
			}
			if username, ok := e.OAuth2User.RawUser["preferred_username"].(string); ok && e.Record.GetString("username") == "" {
				e.Record.Set("name", username)
				log.Println("Set username to:", username)
			}

			if err := app.Save(e.Record); err != nil {
				log.Println("failed to save updated record:", err)
			}
		} else {
			// New registration: populate CreateData so the framework creates the record
			if e.CreateData == nil {
				e.CreateData = map[string]any{}
			}
			if email, ok := e.OAuth2User.RawUser["email"].(string); ok {
				e.CreateData["email"] = email
				log.Println("Will create new record with email:", email)
			}
			if username, ok := e.OAuth2User.RawUser["preferred_username"].(string); ok {
				e.CreateData["name"] = username
				log.Println("Will create new record with name:", username)
			}
		}

		return e.Next()
	})

	if err := app.Start(); err != nil {
		log.Fatal(err)
	}
}


