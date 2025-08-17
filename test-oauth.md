# OAuth Testing Guide

## Testing Google OAuth

### 1. Frontend Setup (React Example)
```jsx
import { useEffect } from 'react';

const GoogleLoginButton = () => {
  const handleGoogleLogin = () => {
    const clientId = 'YOUR_GOOGLE_CLIENT_ID';
    const redirectUri = 'http://localhost:3000/auth/google/callback';
    const scope = 'email profile';
    
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}`;
    
    window.location.href = googleAuthUrl;
  };

  return (
    <button onClick={handleGoogleLogin}>
      Login with Google
    </button>
  );
};
```

### 2. Handle OAuth Callback
```jsx
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const GoogleCallback = () => {
  const [searchParams] = useSearchParams();
  
  useEffect(() => {
    const code = searchParams.get('code');
    
    if (code) {
      // Send code to backend
      fetch('/api/student/auth/google/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          redirect_uri: 'http://localhost:3000/auth/google/callback'
        }),
        credentials: 'include' // Important for cookies
      })
      .then(response => response.json())
      .then(data => {
        console.log('Login successful:', data);
        // Redirect to dashboard or home page
      })
      .catch(error => {
        console.error('Login failed:', error);
      });
    }
  }, [searchParams]);

  return <div>Processing Google login...</div>;
};
```

## Testing Facebook OAuth

### 1. Frontend Setup
```jsx
const FacebookLoginButton = () => {
  const handleFacebookLogin = () => {
    const clientId = 'YOUR_FACEBOOK_CLIENT_ID';
    const redirectUri = 'http://localhost:3000/auth/facebook/callback';
    const scope = 'email,public_profile';
    
    const facebookAuthUrl = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&response_type=code`;
    
    window.location.href = facebookAuthUrl;
  };

  return (
    <button onClick={handleFacebookLogin}>
      Login with Facebook
    </button>
  );
};
```

### 2. Handle Facebook Callback
```jsx
const FacebookCallback = () => {
  const [searchParams] = useSearchParams();
  
  useEffect(() => {
    const code = searchParams.get('code');
    
    if (code) {
      fetch('/api/student/auth/facebook/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code,
          redirect_uri: 'http://localhost:3000/auth/facebook/callback'
        }),
        credentials: 'include'
      })
      .then(response => response.json())
      .then(data => {
        console.log('Login successful:', data);
      })
      .catch(error => {
        console.error('Login failed:', error);
      });
    }
  }, [searchParams]);

  return <div>Processing Facebook login...</div>;
};
```

## Testing with Postman

### 1. Google OAuth Test
```
POST /api/student/auth/google/login
Content-Type: application/json

{
  "code": "4/0AfJohXn...",
  "redirect_uri": "http://localhost:3000/auth/google/callback"
}
```

### 2. Facebook OAuth Test
```
POST /api/student/auth/facebook/login
Content-Type: application/json

{
  "code": "AQBx...",
  "redirect_uri": "http://localhost:3000/auth/facebook/callback"
}
```

## Environment Variables Required

```env
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

FACEBOOK_CLIENT_ID=your_facebook_client_id
FACEBOOK_CLIENT_SECRET=your_facebook_client_secret
FACEBOOK_REDIRECT_URI=http://localhost:3000/auth/facebook/callback
```

## Testing Flow

1. **Setup OAuth Apps**: Create Google and Facebook OAuth applications
2. **Configure Environment**: Add the environment variables
3. **Test Signup**: Use Google/Facebook signup endpoints first
4. **Test Login**: Use Google/Facebook login endpoints with existing accounts
5. **Verify Cookies**: Check that access and refresh tokens are set as cookies
6. **Test Protected Routes**: Verify that authenticated requests work

## Common Issues

- **Invalid redirect URI**: Make sure redirect URI matches exactly in OAuth app settings
- **Missing environment variables**: Check that all OAuth credentials are set
- **CORS issues**: Ensure frontend and backend URLs are properly configured
- **Cookie issues**: Check cookie domain and secure settings
