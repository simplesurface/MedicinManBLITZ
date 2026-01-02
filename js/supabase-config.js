// Supabase Configuration for AI Assistant Feature
// This connects the MM App to your Supabase backend for LLM functionality

const SUPABASE_CONFIG = {
    // Your Supabase project URL
    url: 'https://fzzlkcqvqwdmrshmnzzs.supabase.co',
    
    // Your Supabase anon (public) key - safe to expose in frontend
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ6emxrY3F2cXdkbXJzaG1uenpzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzODk0MjIsImV4cCI6MjA4MTk2NTQyMn0.-2UJa5WeLNoNd8RHCRY1LUQTudi7Wko7VTTLNsYo2Ss',
    
    // Edge Function endpoints
    functions: {
        llmChat: 'functions/v1/llm-chat',
        adminFunctions: 'functions/v1/admin-functions'
    }
};

// Supabase Client Singleton
const SupabaseClient = {
    _client: null,
    _session: null,

    // Initialize Supabase client
    init() {
        if (this._client) return this._client;
        
        // Check if supabase-js is loaded
        if (typeof supabase === 'undefined') {
            console.warn('Supabase JS library not loaded. AI Assistant features will be unavailable.');
            return null;
        }

        this._client = supabase.createClient(
            SUPABASE_CONFIG.url,
            SUPABASE_CONFIG.anonKey
        );

        // Listen for auth changes
        this._client.auth.onAuthStateChange((event, session) => {
            this._session = session;
            console.log('Supabase auth state changed:', event);
        });

        return this._client;
    },

    // Get the client instance
    getClient() {
        if (!this._client) {
            this.init();
        }
        return this._client;
    },

    // Get current session
    async getSession() {
        const client = this.getClient();
        if (!client) return null;
        
        const { data: { session } } = await client.auth.getSession();
        return session;
    },

    // Get auth token for Edge Functions
    async getAuthToken() {
        const session = await this.getSession();
        return session?.access_token || null;
    },

    // Sign in with email/password
    async signIn(email, password) {
        const client = this.getClient();
        if (!client) throw new Error('Supabase client not initialized');

        const { data, error } = await client.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;
        return data;
    },

    // Sign up new user
    async signUp(email, password, fullName) {
        const client = this.getClient();
        if (!client) throw new Error('Supabase client not initialized');

        const { data, error } = await client.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName
                }
            }
        });

        if (error) throw error;
        return data;
    },

    // Sign out
    async signOut() {
        const client = this.getClient();
        if (!client) return;

        const { error } = await client.auth.signOut();
        if (error) throw error;
    },

    // Get current user
    async getUser() {
        const client = this.getClient();
        if (!client) return null;

        const { data: { user } } = await client.auth.getUser();
        return user;
    },

    // Check if user is authenticated
    async isAuthenticated() {
        const session = await this.getSession();
        return !!session;
    }
};

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.SUPABASE_CONFIG = SUPABASE_CONFIG;
    window.SupabaseClient = SupabaseClient;
}
