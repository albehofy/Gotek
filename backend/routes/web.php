<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/backend', function () {
    return view('welcome');
});

// Serve uploaded media / images from external uploads directory or fallback storage
Route::get('/uploads/{path}', function ($path) {
    return serveAppMediaFile($path);
})->where('path', '.*');

Route::get('/storage/{path}', function ($path) {
    return serveAppMediaFile($path);
})->where('path', '.*');

if (!function_exists('serveAppMediaFile')) {
function serveAppMediaFile($path) {
    // Reject path traversal, null bytes, backslashes, or dotfiles
    if (
        !is_string($path)
        || str_contains($path, "\0")
        || str_contains($path, '..')
        || str_contains($path, '\\')
    ) {
        abort(403, 'مسار الملف غير مسموح');
    }

    $cleanPath = ltrim($path, '/');
    $segments = array_filter(explode('/', $cleanPath), fn ($seg) => $seg !== '');
    foreach ($segments as $segment) {
        if ($segment === '.' || $segment === '..' || str_starts_with($segment, '.')) {
            abort(403, 'مسار الملف غير مسموح');
        }
    }

    $fileName = basename($cleanPath);
    if ($fileName === '' || str_starts_with($fileName, '.')) {
        abort(403, 'اسم الملف غير صالح');
    }

    $uploadsBase = config('filesystems.disks.public.root') ?: base_path('../uploads');

    $allowedRoots = array_values(array_filter(array_map('realpath', array_unique([
        $uploadsBase,
        base_path('../uploads'),
        public_path('uploads'),
        public_path('storage'),
        storage_path('app/public'),
    ]))));

    $candidates = [
        $uploadsBase . '/' . $cleanPath,
        $uploadsBase . '/' . $fileName,
        base_path('../uploads/' . $cleanPath),
        base_path('../uploads/' . $fileName),
        public_path('uploads/' . $cleanPath),
        public_path('uploads/' . $fileName),
        public_path('storage/' . $cleanPath),
        public_path('storage/' . $fileName),
        storage_path('app/public/' . $cleanPath),
        storage_path('app/public/' . $fileName),
        $uploadsBase . '/client_plans/' . $fileName,
        $uploadsBase . '/tasks/' . $fileName,
        $uploadsBase . '/task_attachments/' . $fileName,
        $uploadsBase . '/deals/' . $fileName,
        $uploadsBase . '/deals/attachments/' . $fileName,
        $uploadsBase . '/users/' . $fileName,
        $uploadsBase . '/blogs/' . $fileName,
        $uploadsBase . '/projects/' . $fileName,
        $uploadsBase . '/services/' . $fileName,
        $uploadsBase . '/categories/' . $fileName,
        base_path('../uploads/client_plans/' . $fileName),
        base_path('../uploads/tasks/' . $fileName),
        base_path('../uploads/task_attachments/' . $fileName),
        base_path('../uploads/deals/' . $fileName),
        base_path('../uploads/deals/attachments/' . $fileName),
        base_path('../uploads/users/' . $fileName),
        base_path('../uploads/blogs/' . $fileName),
        base_path('../uploads/projects/' . $fileName),
        base_path('../uploads/services/' . $fileName),
        base_path('../uploads/categories/' . $fileName),
        storage_path('app/public/tasks/' . $fileName),
        storage_path('app/public/deals/' . $fileName),
    ];

    $filePath = null;
    foreach ($candidates as $candidate) {
        $resolved = realpath($candidate);
        if (!$resolved || !is_file($resolved)) {
            continue;
        }
        $isContained = false;
        foreach ($allowedRoots as $root) {
            if (str_starts_with($resolved, $root . DIRECTORY_SEPARATOR)) {
                $isContained = true;
                break;
            }
        }
        if ($isContained) {
            $filePath = $resolved;
            break;
        }
    }

    if (!$filePath) {
        abort(404, 'الملف المطلوب غير موجود في النظام');
    }

    $ext = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
    $blockedExts = ['php', 'phtml', 'phar', 'env', 'htaccess', 'sh', 'bash', 'exe', 'bat', 'cmd', 'sql', 'key', 'pem'];
    if (in_array($ext, $blockedExts, true)) {
        abort(403, 'نوع الملف غير مسموح بعرضه');
    }

    // Only safe raster images, PDFs, and media may be rendered inline; everything else (including SVG/HTML/JS/XML) is forced to download
    $safeInlineMimes = [
        'jpg'  => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png'  => 'image/png',
        'gif'  => 'image/gif',
        'webp' => 'image/webp',
        'pdf'  => 'application/pdf',
        'mp4'  => 'video/mp4',
        'webm' => 'video/webm',
        'mp3'  => 'audio/mpeg',
        'wav'  => 'audio/wav',
    ];

    $forceDownload = request()->has('download') || request()->query('dl') == '1' || !array_key_exists($ext, $safeInlineMimes);

    if ($forceDownload) {
        return response()->download($filePath, $fileName, [
            'X-Content-Type-Options' => 'nosniff',
            'Content-Type' => 'application/octet-stream',
        ]);
    }

    $isPrivateDir = str_contains($filePath, DIRECTORY_SEPARATOR . 'client_plans' . DIRECTORY_SEPARATOR)
        || str_contains($filePath, DIRECTORY_SEPARATOR . 'tasks' . DIRECTORY_SEPARATOR)
        || str_contains($filePath, DIRECTORY_SEPARATOR . 'task_attachments' . DIRECTORY_SEPARATOR)
        || str_contains($filePath, DIRECTORY_SEPARATOR . 'deals' . DIRECTORY_SEPARATOR);

    $cacheControl = $isPrivateDir ? 'private, no-store, max-age=0' : 'public, max-age=31536000';

    return response()->file($filePath, [
        'Content-Type' => $safeInlineMimes[$ext],
        'X-Content-Type-Options' => 'nosniff',
        'X-Robots-Tag' => $isPrivateDir ? 'noindex, nofollow' : 'index, follow',
        'Cache-Control' => $cacheControl,
    ]);
}
}

