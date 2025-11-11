<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;
use Illuminate\Support\Str;
use Google_Client;
use Illuminate\Support\Facades\File;

class userController extends Controller
{
    //Función para mostrar todos los usuarios
    public function showUsers()
    {
        $users = User::all();

        if ($users->isEmpty()) {
            return response()->json(['message' => 'No hay usuarios disponibles'], 200);
        }

        return response()->json($users, 200);
    }

    public function showUser($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        return response()->json($user, 200);
    }

    public function insertUser(Request $request)
    {
        // Validación de los datos
        $validator = Validator::make($request->all(), [
            'username' => 'required|string|max:255|unique:users',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'birthday' => 'required|date_format:Y-m-d',
            'bio' => 'nullable|string|max:255',
            'avatar' => 'nullable|string|max:255', 
            'is_admin' => 'nullable|boolean',
        ], [
            'email.unique' => 'El email ya está registrado.',
            'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
        ]);
    
        // Si hay errores de validación, devolver respuesta con los errores
        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors(),
                'status' => 400
            ], 400);
        }
    
        // Lista de avatares predeterminados
        $defaultAvatars = [
            'avatars/avatarDefault1.png',
            'avatars/avatarDefault2.png',
            'avatars/avatarDefault3.png',
            'avatars/avatarDefault4.png',
            'avatars/avatarDefault5.png',
            'avatars/avatarDefault6.png',
        ];
    
        // Si el avatar no se proporciona, asignamos uno aleatorio
        $avatar = $request->avatar ?? $defaultAvatars[array_rand($defaultAvatars)];
    
        $isAdmin = $request->has('is_admin') ? (bool)$request->is_admin : false;

        // Crear el usuario
        $user = User::create([
            'username' => $request->username,
            'email' => $request->email,
            'password' => Hash::make($request->password), // Cifrar la contraseña
            'birthday' => $request->birthday,
            'bio' => $request->bio,
            'avatar' => $avatar,
            'is_admin' => $isAdmin,
        ]);
    
        return response()->json([
            'message' => 'Usuario creado correctamente',
            'status' => 201
        ], 201);
    }
    


    public function deleteUser($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        $user->delete();

        return response()->json(['message' => 'Usuario eliminado correctamente'], 200);
    }

    public function updateUser($id, Request $request)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        $validator = Validator::make($request->all(), [
            'username' => 'string|max:255',
            'email' => 'email|unique:users,email,' . $id,
            'birthday' => 'date',
            'bio' => 'nullable|string',
            'avatar' => 'nullable|string'
        ], [
            'email.unique' => 'El email ya está registrado.',
            'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors(),
                'status' => 400
            ], 400);
        }

        if ($request->has('username')) {
            $user->username = $request->username;
        }
        if ($request->has('email')) {
            $user->email = $request->email;
        }
        if ($request->has('birthday')) {
            $user->birthday = $request->birthday;
        }
        if ($request->has('bio')) {
            $user->bio = $request->bio;
        }
        if ($request->has('avatar')) {
            $user->avatar = $request->avatar;
        }

        $user->save();

        return response()->json(['message' => 'Usuario actualizado correctamente'], 200);
    }

    public function login(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
                'password' => 'required|string|min:8',
            ]);
    
            if ($validator->fails()) {
                return response()->json([
                    'message' => 'Error de validación',
                    'errors' => $validator->errors(),
                    'status' => 400
                ], 400);
            }
    
            if (!Auth::attempt($request->only('email', 'password'))) {
                return response()->json([
                    'message' => 'Credenciales incorrectas',
                    'status' => 401
                ], 401);
            }
    
            $user = Auth::user();
            $token = $user->createToken('api_token')->plainTextToken;
    
            return response()->json([
                'message' => 'Inicio de sesión exitoso',
                'user' => [
                    'id' => $user->id,
                    'username' => $user->username,
                    'email' => $user->email,
                    'bio' => $user->bio,
                    'avatar' => $user->avatar,
                    'is_admin' => $user->is_admin,
                    'imageProfile' => $user->imageProfile,
                    'created_at' => $user->created_at,
                    'updated_at' => $user->updated_at
                ],
                'token' => $token,
                'status' => 200
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage(),
                'status' => 500
            ], 500);
        }
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Sesión cerrada correctamente',
            'status' => 200
        ]);
    }

    public function checkAuth(Request $request)
    {
        if (auth()->check()) {
            return response()->json(['authenticated' => true]);
        }

        return response()->json(['authenticated' => false], 200);
    }


    public function handleGoogleLogin(Request $request)
    {
        try {
            $client = new Google_Client(['client_id' => env('GOOGLE_CLIENT_ID')]);
            $payload = $client->verifyIdToken($request->input('token'));

            if (!$payload) {
                return response()->json(['error' => 'Token inválido'], 401);
            }

            // Establece una fecha de cumpleaños por defecto (ej: 18 años atrás)
            $defaultBirthday = now()->subYears(18)->format('Y-m-d');

            $user = User::firstOrCreate(
                ['email' => $payload['email']],
                [
                    'username' => $payload['name'],
                    'google_id' => $payload['sub'],
                    'password' => Hash::make(Str::random(16)),
                    'avatar' => $payload['picture'],
                    'birthday' => $defaultBirthday, // Añade el campo requerido
                    'bio' => null, // Otros campos requeridos
                ]
            );

            $authToken = $user->createToken('google-token')->plainTextToken;

            return response()->json([
                'user' => $user,
                'token' => $authToken
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Error al verificar el token de Google',
                'message' => $e->getMessage()
            ], 401);
        }
    }
    public function checkAdminStatus(Request $request)
    {
        return response()->json([
            'is_admin' => (bool)$request->user()->is_admin // Convertir a booleano explícitamente
        ]);
    }


 public function updateAvatar($id, Request $request)
    {
        // Encontrar al usuario por ID
        $user = User::find($id);
        
        if (!$user) {
            return response()->json(['message' => 'Usuario no encontrado'], 404);
        }

        $defaultAvatars = [
            'avatars/avatarDefault1.png',
            'avatars/avatarDefault2.png',
            'avatars/avatarDefault3.png',
            'avatars/avatarDefault4.png',
            'avatars/avatarDefault5.png',
            'avatars/avatarDefault6.png',
        ];
        // Validar que se ha recibido el archivo de la imagen
        $validator = Validator::make($request->all(), [
            'avatar' => 'required|file|mimes:jpg,jpeg,png,gif|max:2048',  // Validación para el avatar
        ]);
    
        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors(),
                'status' => 400
            ], 400);
        }
    
        // Subir la imagen
        if ($request->hasFile('avatar')) {
            
        if (!in_array($user->avatar, $defaultAvatars)) {
            File::delete(public_path($user->avatar));
        }
            $file = $request->file('avatar');
            $filename = time() . '_' . $file->getClientOriginalName();
            $path = $file->move(public_path('avatars'), $filename);
    
            // Guardar la ruta del avatar en el usuario
            $user->avatar = 'avatars/' . $filename;
            $user->save();
    
            return response()->json(['message' => 'Avatar actualizado correctamente', 'path' => 'avatars/' . $filename], 200);
        }
    
        return response()->json(['message' => 'No se ha recibido archivo de imagen'], 400);
    }


    public function updateCover($id, Request $request)
{
    $request->validate([
        'imageProfile' => 'required|string|in:p1.png,p2.png,p3.png,p4.png,p5.png,p6.png,p7.png,p8.png,p9.png,p10.png,p11.png,p12.png', // ajustá según tus imágenes
    ]);

    $user = User::findOrFail($id);
    $user->imageProfile = $request->input('imageProfile');
    $user->save();

    return response()->json([
        'message' => 'Imagen de portada actualizada correctamente.',
        'imageProfile' => $user->imageProfile,
    ]);
}




}
