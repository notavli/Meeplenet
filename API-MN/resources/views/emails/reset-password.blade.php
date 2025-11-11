<!DOCTYPE html>
<html>
<head>
    <title>Restablecer Contraseña - Meeplnet</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .button { 
            display: inline-block; 
            padding: 10px 20px; 
            background-color: #3b82f6; 
            color: white !important; 
            text-decoration: none; 
            border-radius: 5px; 
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <h2>Restablecer Contraseña</h2>
        <p>Hemos recibido una solicitud para restablecer la contraseña de tu cuenta en Meeplnet.</p>
        
        <p>Para continuar con el proceso, haz clic en el siguiente botón:</p>
        
        <a href="{{ env('FRONTEND_URL') }}/reset-password/{{ $token }}?email={{ urlencode($email) }}" class="button">
            Restablecer contraseña
        </a>
        

        <p>Si no solicitaste este cambio, puedes ignorar este mensaje. Tu contraseña permanecerá igual.</p>
        
        <p>El enlace expirará en 60 minutos.</p>
        
        <p>Gracias,<br>El equipo de Meeplnet</p>
    </div>
</body>
</html>
