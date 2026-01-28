"""add role to tasks

Revision ID: d1e2f3g4h5i6
Revises: 793a7f2e382c
Create Date: 2026-01-26 11:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'd1e2f3g4h5i6'
down_revision: Union[str, None] = '793a7f2e382c'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Manually add role column to tasks table as requested to fix 500 error
    # We use execute because the Task model is not available in local codebase to autogenerate from
    op.execute('ALTER TABLE tasks ADD COLUMN IF NOT EXISTS role VARCHAR')


def downgrade() -> None:
    op.execute('ALTER TABLE tasks DROP COLUMN IF EXISTS role')
