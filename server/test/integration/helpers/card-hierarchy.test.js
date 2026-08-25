const { expect } = require('chai');

const createCard = (values = {}) =>
  Card.qm.createOne({
    type: Card.Types.STORY,
    position: null,
    name: 'Test card',
    boardId: '100',
    listId: '10',
    ...values,
  });

const expectExit = async (promise, exitName) => {
  try {
    await promise;
  } catch (error) {
    expect(error.code).to.equal(exitName);
    return;
  }

  throw new Error(`Expected helper exit: ${exitName}`);
};

describe('cards.validateHierarchy (helper)', () => {
  beforeEach(async () => {
    await Card.destroy({});
  });

  it('allows a parent on the same board even when it is in a different list', async () => {
    const parent = await createCard({ listId: '11' });

    const result = await sails.helpers.cards.validateHierarchy.with({
      boardId: '100',
      parentCardId: parent.id,
    });

    expect(result).to.equal(true);
  });

  it('rejects a parent on another board', async () => {
    const parent = await createCard({ boardId: '200' });

    await expectExit(
      sails.helpers.cards.validateHierarchy.with({
        boardId: '100',
        parentCardId: parent.id,
      }),
      'parentCardMustBelongToBoard',
    );
  });

  it('rejects a card as its own parent', async () => {
    const card = await createCard();

    await expectExit(
      sails.helpers.cards.validateHierarchy.with({
        cardId: card.id,
        boardId: card.boardId,
        parentCardId: card.id,
      }),
      'parentCardCreatesCycle',
    );
  });

  it('rejects reparenting a card below one of its descendants', async () => {
    const root = await createCard({ name: 'Root' });
    const child = await createCard({ name: 'Child', parentCardId: root.id });
    const grandchild = await createCard({ name: 'Grandchild', parentCardId: child.id });

    await expectExit(
      sails.helpers.cards.validateHierarchy.with({
        cardId: root.id,
        boardId: root.boardId,
        parentCardId: grandchild.id,
      }),
      'parentCardCreatesCycle',
    );
  });

  it('rejects moving a card to another board while it still has children', async () => {
    const parent = await createCard({ name: 'Parent' });
    await createCard({ name: 'Child', parentCardId: parent.id });

    await expectExit(
      sails.helpers.cards.validateHierarchy.with({
        cardId: parent.id,
        boardId: '200',
        parentCardId: null,
      }),
      'childCardsMustBelongToBoard',
    );
  });
});
