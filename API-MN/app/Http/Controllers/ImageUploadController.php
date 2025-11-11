<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ImageUploadController extends Controller
{
    public function upload(Request $request)
    {
        // Validamos que exista un archivo de tipo imagen
        $request->validate([
            'file' => 'required|image|max:2048',  // Asegúrate de que sea una imagen y no exceda 2MB
        ]);
        
        // Subimos el archivo a la carpeta 'uploads' en el disco 'public'
        $path = $request->file('file')->store('uploads', 'public');
        
        // Retornamos la URL de la imagen subida
        return response()->json([
            'imageUrl' => asset('storage/' . $path),  // Esta es la URL que el editor necesita
        ]);
    }
}

