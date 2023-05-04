<?php

namespace App\Http\Controllers\v1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Blogs;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;


class BlogsController extends Controller
{
    public function add(){
        return response()->json(['message' => 'Add Blog']);
    }
    public function store(Request $request){
        $validator = Validator::make($request->all(), [
            'title' => 'required',
            'short_content' => 'required',
            'cover' => 'required',
            'content' => 'required',
            'status' => 'required'
        ]);
        if ($validator->fails()) {
            $response = [
                'success' => false,
                'message' => 'Validation Error.', $validator->errors(),
                'status'=> 500
            ];
            return response()->json($response, 404);
        }

        $data = Blogs::create($request->all());
        if (is_null($data)) {
            $response = [
            'data'=>$data,
            'message' => 'error',
            'status' => 500,
        ];
        return response()->json($response, 200);
        }
        $response = [
            'data'=>$data,
            'success' => true,
            'status' => 200,
        ];
        return response()->json($response, 200);
    }

    public function getById($id){
        $data= Blogs::where('id', $id)->get();
        if (is_null($data)) {
            $response = [
                'success' => false,
                'message' => 'Data not found.',
                'status' => 404
            ];
            return response()->json($response, 404);
        }
        return response()->json($data, 200);
    }


    public function edit($id)
{
    $data = Blogs::where('id', $id)->first();

    if (!$data) {
        return response()->json(['error' => 'blog not found'], 404);
    }

    return response()->json($data, 200);
}

public function update(Request $request, $id)
{
    $validator = Validator::make($request->all(), [
        'title' => 'required',
        'short_content' => 'required',
        'content' => 'required',
    ]);

    if ($validator->fails()) {
        return response()->json([
            'success' => false,
            'message' => 'Validation Error.',
            'errors' => $validator->errors(),
            'status'=> 500
        ], 404);
    }

    $blog = Blogs::find($id);

    if (!$blog) {
        return response()->json([
            'success' => false,
            'message' => 'Data not found.',
            'status' => 404
        ], 404);
    }

    $blog->fill($request->all());

    $blog->save();

    return response()->json([
        'success' => true,
        'message' => 'Blog updated successfully.',
        'data' => $blog,
        'status' => 200
    ], 200);
}




    public function delete($id)
    {
        $blog = Blogs::find($id);

        if (!$blog) {
            return response()->json([
                'success' => false,
                'message' => 'Data not found.',
                'status' => 404
            ], 404);
        }

        $blog->delete();

        return response()->json([
            'success' => true,
            'message' => 'Blog deleted successfully.',
            'status' => 200
        ], 200);
    }


    public function getAll(){
        $data = Blogs::paginate(10);
        if (is_null($data)) {
            $response = [
                'success' => false,
                'message' => 'Data not found.',
                'status' => 404
            ];
            return response()->json($response, 404);
        }

        $response = [
            'data'=>$data,
            'success' => true,
            'status' => 200,
        ];
        return response()->json($response, 200);
    }

    public function getTop(Request $request){
        $data = DB::table('blogs')
                ->select('blogs.*')
                ->where('status',1)
                ->limit(10)
                ->get();

        $response = [
            'data'=>$data,
            'success' => true,
            'status' => 200,
        ];
        return response()->json($response, 200);
    }

    public function getPublic(Request $request){
        $data = DB::table('blogs')
                ->select('blogs.*')
                ->get();

        $response = [
            'data'=>$data,
            'success' => true,
            'status' => 200,
        ];
        return response()->json($response, 200);
    }
}
