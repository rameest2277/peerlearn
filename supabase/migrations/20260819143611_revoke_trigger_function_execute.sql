/*
# Revoke EXECUTE on internal trigger functions

## Purpose
The security advisor flagged that the 3 SECURITY DEFINER trigger functions
(handle_new_user, recompute_seller_rating, on_transaction_state_change) are
callable via the REST API by anon and authenticated roles. These are internal
trigger functions not meant to be called directly. Revoke EXECUTE from public
and grant only to the postgres role (which runs triggers).

## Security
- Prevents anon/authenticated users from invoking trigger functions via /rest/v1/rpc.
- Triggers still fire normally because they execute as the table owner / definer.
*/

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.recompute_seller_rating() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.on_transaction_state_change() FROM PUBLIC, anon, authenticated;
