/*!
 * Copyright (c) 2024 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

module.exports = {
  inputs: {
    cardId: {
      type: 'string',
    },
    boardId: {
      type: 'string',
      required: true,
    },
    parentCardId: {
      type: 'string',
      allowNull: true,
    },
  },

  exits: {
    parentCardNotFound: {},
    parentCardMustBelongToBoard: {},
    parentCardCreatesCycle: {},
    childCardsMustBelongToBoard: {},
  },

  async fn(inputs) {
    if (inputs.parentCardId) {
      if (inputs.cardId === inputs.parentCardId) {
        throw 'parentCardCreatesCycle';
      }

      let ancestor = await Card.qm.getOneById(inputs.parentCardId);
      if (!ancestor) {
        throw 'parentCardNotFound';
      }

      if (ancestor.boardId !== inputs.boardId) {
        throw 'parentCardMustBelongToBoard';
      }

      const visitedIds = new Set();
      while (ancestor) {
        if (ancestor.id === inputs.cardId) {
          throw 'parentCardCreatesCycle';
        }

        if (!ancestor.parentCardId) {
          break;
        }

        if (visitedIds.has(ancestor.id)) {
          throw 'parentCardCreatesCycle';
        }

        visitedIds.add(ancestor.id);
        ancestor = await Card.qm.getOneById(ancestor.parentCardId);

        if (!ancestor) {
          throw 'parentCardNotFound';
        }
      }
    }

    if (inputs.cardId) {
      const childCardOnAnotherBoard = await Card.findOne({
        parentCardId: inputs.cardId,
        boardId: {
          '!=': inputs.boardId,
        },
      });

      if (childCardOnAnotherBoard) {
        throw 'childCardsMustBelongToBoard';
      }
    }

    return true;
  },
};
