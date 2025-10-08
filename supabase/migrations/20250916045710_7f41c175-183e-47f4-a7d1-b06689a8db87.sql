-- Insert initial API endpoints into the api_endpoints table
-- Only SRS (Symbolic Resonance Solver) API endpoints
INSERT INTO public.api_endpoints (
  id, method, path, target_method, target_url, cost_per_request,
  rate_limit_per_minute, timeout_ms, requires_auth, auth_type, auth_header_name
) VALUES
-- SRS API - Main solver endpoint
(gen_random_uuid(), 'POST', '/v1/srs/solve', 'POST', 'https://api.psizero.ai/v1/srs/solve', 10, 30, 30000, true, 'bearer', 'Authorization'),

-- OAuth2 Authentication (public endpoint - required for authentication)
(gen_random_uuid(), 'POST', '/oauth/token', 'POST', 'https://api.psizero.ai/oauth/token', 1, 100, 10000, false, 'none', null)

ON CONFLICT (path, method) DO NOTHING;