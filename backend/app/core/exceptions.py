class AppError(Exception):
    """Base application error raised by services."""

    status_code = 400
    message = "Une erreur est survenue."

    def __init__(self, message: str | None = None):
        self.message = message or self.message
        super().__init__(self.message)


class NotFoundError(AppError):
    status_code = 404
    message = "Ressource introuvable."


class ForbiddenError(AppError):
    status_code = 403
    message = "Accès refusé."


class ConflictError(AppError):
    status_code = 409
    message = "Conflit avec une ressource existante."


class ValidationError(AppError):
    status_code = 422
    message = "Données invalides."


class AuthError(AppError):
    status_code = 401
    message = "Authentification requise."
