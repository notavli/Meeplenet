<?php

return [
    'paths' => ['api/*', 'login', 'logout', 'check-auth', 'sanctum/csrf-cookie'],
    
    'allowed_methods' => ['*'],
    
    'allowed_origins' => ['http://localhost:4200'], // URL de tu frontend Angular
    
    'allowed_headers' => ['*'],
    
    'exposed_headers' => [],
    
    'max_age' => 0,
    
    'supports_credentials' => true, // Importante para manejar cookies
];