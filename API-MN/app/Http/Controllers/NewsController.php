<?php


namespace App\Http\Controllers;

use App\Models\News;
use Illuminate\Http\Request;

class NewsController extends Controller
{
    // Mostrar todas las noticias
    public function index()
    {
        $news = News::with(['user', 'lastEditedUser'])->get();  // Cargar la relación 'user' y 'lastEditedUser'
        return response()->json($news);
    }

    // Mostrar una noticia por su ID
    public function show($id)
    {
        $news = News::with(['user', 'lastEditedUser'])->findOrFail($id);  // Cargar la relación 'user' y 'lastEditedUser'
        return response()->json($news);
    }

    // Crear una nueva noticia
    public function store(Request $request)
    {
        // Validación de los datos de la solicitud
        $request->validate([
            'title' => 'required|string|max:255',  // Título obligatorio
            'body' => 'required|string',           // Cuerpo obligatorio
            'user_id' => 'required|exists:users,id',

        ], [
            // Mensajes personalizados para errores de validación
            'title.required' => 'El título es obligatorio.',
            'title.string' => 'El título debe ser una cadena de texto.',
            'title.max' => 'El título no debe exceder los 255 caracteres.',
            'body.required' => 'El cuerpo de la noticia es obligatorio.',
            'body.string' => 'El cuerpo debe ser una cadena de texto.',
        ]);

        try {
            $news = new News();
            $news->title = $request->title;
            $news->body = $request->body;
            $news->user_id = $request->user_id;
            $news->last_edited_by = $request->user_id;




            $news->save();

            // Respuesta exitosa con la noticia recién creada
            return response()->json($news, 201);  // Código 201 para creación exitosa

        } catch (\Exception $e) {
            // Manejo de errores generales
            return response()->json([
                'error' => 'Hubo un problema al guardar la noticia.',
                'message' => $e->getMessage(),
            ], 500);  // Error 500 si ocurre una excepción
        }
    }

    // Actualizar una noticia
    // Actualizar una noticia
    public function update(Request $request, $id)
    {
        // Validación de los datos de la solicitud
        $request->validate([
            'title' => 'required|string|max:255',  // Título obligatorio
            'body' => 'required|string',           // Cuerpo obligatorio
        ], [
            'title.required' => 'El título es obligatorio.',
            'title.string' => 'El título debe ser una cadena de texto.',
            'title.max' => 'El título no debe exceder los 255 caracteres.',
            'body.required' => 'El cuerpo de la noticia es obligatorio.',
            'body.string' => 'El cuerpo debe ser una cadena de texto.',
        ]);

        try {
            $news = News::findOrFail($id);

            // Actualizar los campos
            $news->title = $request->title;
            $news->body = $request->body;
            $news->last_edited_by = $request->user_id; // Usamos user_id para 'last_edited_by'


            $news->save();

            return response()->json($news);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Hubo un problema al actualizar la noticia.',
                'message' => $e->getMessage(),
            ], 500);
        }
    }



    // Eliminar una noticia
    public function destroy($id)
    {
        $news = News::findOrFail($id);
        $news->delete();

        return response()->json(['message' => 'Noticia eliminada']);
    }



    public function uploadImage(Request $request, $id)
    {
        // Validación de la imagen con mensajes claros
        $request->validate([
            'image' => 'required|image|mimes:jpg,jpeg,png,gif|max:2048',
        ], [
            'image.required' => 'Debes seleccionar una imagen.',
            'image.image' => 'El archivo debe ser una imagen válida.',
            'image.mimes' => 'Formato no válido. Usa jpg, jpeg, png o gif.',
            'image.max' => 'La imagen es demasiado grande. Máximo 2MB.',
        ]);

        try {
            $news = News::findOrFail($id);

            // Guardar la nueva imagen
            $path = $request->file('image')->store('news_images', 'public');

            // Actualizar la ruta en la base de datos
            $news->image = $path;
            $news->save();

            return response()->json([
                'message' => 'Imagen actualizada correctamente.',
                'image_path' => $path,
                'news' => $news
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Hubo un problema al subir la imagen.',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    public function likeNews(Request $request, $newsId)
    {
        $userId = $request->validate([
            'user_id' => 'required|exists:users,id',
        ])['user_id'];

        $news = News::findOrFail($newsId);

        if ($news->likedByUsers()->where('user_id', $userId)->exists()) {
            return response()->json(['message' => 'Ya diste like'], 400);
        }

        $news->likedByUsers()->attach($userId);

        return response()->json(['message' => 'Like registrado']);
    }



    public function unlikeNews(Request $request, $newsId)
    {
        $userId = $request->validate([
            'user_id' => 'required|exists:users,id',
        ])['user_id'];

        $news = News::findOrFail($newsId);

        $news->likedByUsers()->detach($userId);

        return response()->json(['message' => 'Like eliminado']);
    }

public function hasLiked($newsId, $userId)
{
    $news = News::findOrFail($newsId);

    $hasLiked = $news->likedByUsers()->where('user_id', $userId)->exists();

    return response()->json(['liked' => $hasLiked]);
}

public function getLikesCount($newsId)
{
    $news = News::findOrFail($newsId);

    // Contamos los usuarios que han dado like
    $likesCount = $news->likedByUsers()->count();

    return response()->json(['likes_count' => $likesCount]);
}


}
