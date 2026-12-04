<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    private const DEPARTMENT_EMAILS = [
        'info' => 'info@lovetalkpodcast.in',
        'support' => 'support@lovetalkpodcast.in',
        'advertise' => 'advertise@lovetalkpodcast.in',
        'hr' => 'hr@lovetalkpodcast.in',
    ];

    /**
     * Store an incoming Contact Us inquiry and route it to the selected department mailbox.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'nullable|string|max:50',
            'department' => 'nullable|string|in:info,support,advertise,hr',
            'subject' => 'required|string|max:255',
            'message' => 'required|string|min:5|max:5000',
        ]);

        $department = $validated['department'] ?? 'info';
        $recipientEmail = self::DEPARTMENT_EMAILS[$department] ?? 'info@lovetalkpodcast.in';

        $contactMessage = ContactMessage::create([
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
            'phone' => isset($validated['phone']) ? trim($validated['phone']) : null,
            'department' => $department,
            'recipient_email' => $recipientEmail,
            'subject' => trim($validated['subject']),
            'message' => trim($validated['message']),
            'status' => 'new',
            'ip_address' => $request->ip(),
        ]);

        return response()->json([
            'success' => true,
            'message' => "Thank you! Your inquiry has been routed to {$recipientEmail}.",
            'data' => [
                'id' => $contactMessage->id,
                'department' => $contactMessage->department,
                'recipient_email' => $contactMessage->recipient_email,
                'created_at' => $contactMessage->created_at,
            ],
        ], 201);
    }

    /**
     * List all contact inquiries for Super Admin.
     */
    public function index(Request $request): JsonResponse
    {
        $query = ContactMessage::orderBy('created_at', 'desc');

        if ($request->filled('department') && $request->input('department') !== 'all') {
            $query->where('department', $request->input('department'));
        }

        if ($request->filled('status') && $request->input('status') !== 'all') {
            $query->where('status', $request->input('status'));
        }

        $inquiries = $query->get();

        return response()->json([
            'success' => true,
            'data' => $inquiries,
        ]);
    }

    /**
     * Update inquiry status (new, read, replied, archived).
     */
    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $inquiry = ContactMessage::findOrFail($id);
        $validated = $request->validate([
            'status' => 'required|string|in:new,read,replied,archived',
        ]);

        $inquiry->update(['status' => $validated['status']]);

        return response()->json([
            'success' => true,
            'data' => $inquiry,
        ]);
    }

    /**
     * Delete an inquiry record.
     */
    public function destroy(string $id): JsonResponse
    {
        $inquiry = ContactMessage::findOrFail($id);
        $inquiry->delete();

        return response()->json([
            'success' => true,
            'message' => 'Inquiry deleted.',
        ]);
    }
}
