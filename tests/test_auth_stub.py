import os
import unittest
from unittest.mock import patch

from fastapi import HTTPException

from auth_stub import MockUser, get_current_user, verify_management_role


class MockAuthTests(unittest.TestCase):
    def test_mock_auth_is_disabled_unless_explicitly_enabled(self):
        with patch.dict(os.environ, {"CANTEEN_MOCK_AUTH": "false"}):
            with self.assertRaises(HTTPException) as raised:
                get_current_user()

        self.assertEqual(raised.exception.status_code, 503)

    def test_enabled_mock_user_has_management_role(self):
        with patch.dict(os.environ, {"CANTEEN_MOCK_AUTH": "true"}):
            user = get_current_user()

        self.assertEqual(user.role, "management")

    def test_non_management_role_is_forbidden(self):
        with self.assertRaises(HTTPException) as raised:
            verify_management_role(MockUser(role="user"))

        self.assertEqual(raised.exception.status_code, 403)


if __name__ == "__main__":
    unittest.main()
