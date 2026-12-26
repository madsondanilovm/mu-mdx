-- Nothing a character wears loses durability any more, neither from blows nor from a knight's mastery (MdxNoWearPlugIn.cs mends what is already worn).
UPDATE config."GameConfiguration" SET "DamagePerOneItemDurability" = 1e300, "DamagePerOnePetDurability" = 1e300, "HitsPerOneItemDurability" = 1e300;
UPDATE config."ConstValueAttribute" SET "Value" = 0 WHERE "DefinitionId" = '3c9e7f2a-b1d4-8e6f-5a0c-1d8f3b5e7a2d';
