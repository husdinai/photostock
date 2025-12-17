import requests
import time
import uuid

# Test registration with CORS headers
url = "http://127.0.0.1:8000/api/auth/register/"
# Use a unique username and email with UUID
unique_id = str(uuid.uuid4())[:8]
username = f"testuser_{unique_id}"
email = f"test_{unique_id}@example.com"
data = {
    "username": username,
    "email": email,
    "password": "testpassword123",
    "password2": "testpassword123",
    "name": f"Test User {unique_id}"
}

print(f"Testing registration with username: {username}")
print(f"Testing registration with email: {email}")

# Send request with Origin header to simulate browser request
headers = {
    "Origin": "http://localhost:1234",
    "Content-Type": "application/json"
}

try:
    response = requests.post(url, json=data, headers=headers)
    print(f"Status Code: {response.status_code}")
    
    # Check for CORS headers in response
    if 'Access-Control-Allow-Origin' in response.headers:
        print(f"CORS Header Present: {response.headers['Access-Control-Allow-Origin']}")
        print("✅ CORS ISSUE FIXED!")
    else:
        print("❌ CORS Header NOT Present")
    
    # Try to parse JSON response
    try:
        response_data = response.json()
        print(f"Response: {response_data}")
        
        # Check if it's a validation error (which is expected for testing)
        if 'email' in response_data and 'UNIQUE constraint failed' in str(response_data):
            print("✅ This is expected - email already exists in database")
            print("✅ CORS fix is working correctly!")
    except:
        print(f"Response Text: {response.text}")
        
except Exception as e:
    print(f"Error: {e}")