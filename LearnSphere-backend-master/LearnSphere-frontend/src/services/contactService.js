const BASE_URL = import.meta?.env?.VITE_BACKEND_BASE_URL || 'http://localhost:8070';
const CONTACT_API_BASE_URL = `${BASE_URL}/api/contact`;

/**
 * Submit a contact message
 * @param {{firstName?: string, lastName?: string, name?: string, email: string, subject: string, message: string}} payload
 */
export async function submitContactMessage(payload) {
  // Detailed logging of the payload being sent
  console.log('=== CONTACT SERVICE DEBUG ===');
  console.log('Contact service - sending payload:', payload);
  console.log('Contact service - payload type:', typeof payload);
  console.log('Contact service - payload firstName:', payload.firstName);
  console.log('Contact service - payload lastName:', payload.lastName);
  console.log('Contact service - payload keys:', Object.keys(payload));
  console.log('Contact service - JSON stringified payload:', JSON.stringify(payload));
  console.log('Contact service - JSON stringified payload type:', typeof JSON.stringify(payload));
  
  // Send JSON format - the backend expects exactly this structure
  const response = await fetch(`${CONTACT_API_BASE_URL}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    console.error('Contact API error response:', text);
    console.error('Response status:', response.status);
    console.error('Response headers:', Object.fromEntries(response.headers.entries()));
    
    // Try to parse the error response as JSON to get more details
    try {
      const errorJson = JSON.parse(text);
      console.error('Contact API error response (parsed):', errorJson);
    } catch (e) {
      console.error('Contact API error response (raw text):', text);
    }
    
    throw new Error(text || `Failed to submit contact message (status ${response.status})`);
  }

  const responseData = await response.json();
  console.log('Contact API success response:', responseData);
  return responseData;
}

export async function getAllContactMessages() {
  const response = await fetch(`${CONTACT_API_BASE_URL}`);
  if (!response.ok) throw new Error('Failed to load contact messages');
  return response.json();
}

export async function getContactMessage(id) {
  const response = await fetch(`${CONTACT_API_BASE_URL}/${id}`);
  if (!response.ok) throw new Error('Failed to load contact message');
  return response.json();
}

export async function deleteContactMessage(id) {
  const response = await fetch(`${CONTACT_API_BASE_URL}/${id}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Failed to delete contact message');
}


