# Support

Stuck? Work through these in order:

1. Run the diagnostic and read its recommendation:
   ```bash
   node src/cli.mjs doctor
   ```
2. Check [docs/troubleshooting.md](docs/troubleshooting.md) for callback,
   expired-auth, scope, and quota errors.
3. Check the [FAQ](docs/faq.md).
4. Still stuck? Open an issue and attach a **sanitized** report:
   ```bash
   node src/cli.mjs report --out report.json
   ```
   The report redacts tokens, emails, and client ids. Never attach
   `auth.json`, access tokens, refresh tokens, or authorization codes.

For security issues, see [SECURITY.md](SECURITY.md) instead of opening a
public issue with sensitive details.
