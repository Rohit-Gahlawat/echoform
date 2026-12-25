-- The project is now called EchoForm, so the three demo accounts move to the new address.
-- Only these three rows can match. On a new database there are none, and this does nothing.
UPDATE "User" SET "email" = 'admin@echoform.demo' WHERE "email" = 'admin@loop.demo';
UPDATE "User" SET "email" = 'analyst@echoform.demo' WHERE "email" = 'analyst@loop.demo';
UPDATE "User" SET "email" = 'viewer@echoform.demo' WHERE "email" = 'viewer@loop.demo';
