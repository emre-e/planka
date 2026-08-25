/*!
 * Copyright (c) 2024 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

exports.up = async (knex) =>
  knex.schema.alterTable('card', (table) => {
    /* Columns */

    table.bigInteger('parent_card_id');
    table.specificType('child_position', 'double precision');

    /* Indexes */

    table.index(['parent_card_id', 'child_position']);
  });

exports.down = (knex) =>
  knex.schema.table('card', (table) => {
    table.dropColumn('child_position');
    table.dropColumn('parent_card_id');
  });
