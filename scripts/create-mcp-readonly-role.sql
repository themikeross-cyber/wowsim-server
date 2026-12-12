-- Reference only. Do not run this from the seed script.
-- Replace the password before running these statements by hand.
-- wowsim_mcp_ro can read public_items and is denied every other table.

CREATE ROLE wowsim_mcp_ro LOGIN PASSWORD 'replace-with-a-strong-password';

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM wowsim_mcp_ro;
GRANT USAGE ON SCHEMA public TO wowsim_mcp_ro;
GRANT SELECT ON TABLE public_items TO wowsim_mcp_ro;
