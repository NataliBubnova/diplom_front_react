import axios from 'axios';

const TOKEN_STORAGE_KEY = 'auth_tokens';

export const saveTokens = (tokens) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
};

export const getTokens = () => {
    const tokens = localStorage.getItem(TOKEN_STORAGE_KEY);
    return tokens ? JSON.parse(tokens) : null;
};

export const clearTokens = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
};

export const isAccessTokenExpired = () => {
    const tokens = getTokens();
    if (!tokens || !tokens.access_token) return true;

    const tokenPayload = JSON.parse(atob(tokens.access_token.split('.')[1]));
    const expirationTime = tokenPayload.exp * 1000; 
    return Date.now() >= expirationTime;
};

export const refreshTokens = async () => {
    const tokens = getTokens();
    if (!tokens || !tokens.refresh_token) {
        console.error('Refresh token not found');
        return null;
    }

    try {
        const response = await axios.post('http://127.0.0.1:8000/api/token/refresh/', {
            refresh: tokens.refresh_token,
        });

        const newTokens = {
            access_token: response.data.access,
            refresh_token: tokens.refresh_token,
        };

        saveTokens(newTokens);
        return newTokens;
    } catch (error) {
        console.error('Failed to refresh tokens:', error);
        clearTokens();
        return null;
    }
};