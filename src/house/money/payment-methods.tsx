import { words } from "@/house/locale";
import { type Account, type Action, type Card, type Write, cardName } from "./ledger";
import { Change, Group, Row, Sheet } from "./parts";

export interface PaymentMethodsProps extends Account {
  cards: readonly Card[];
  defaultId: string | null;
  address: readonly string[];
  onDefault: Action<string | null>;
  /** Open the provider's hosted form. Only masked summaries come back as props. */
  onAdd: Write;
}
export function PaymentMethods({ cards, defaultId, address, onDefault, onAdd, ...sheet }: PaymentMethodsProps) {
  const s = words.work.money.methods;
  return (
    <Sheet {...sheet}>
      <Group>
        {cards.map((card) => (
          <Row key={card.id} label={cardName(card)}>
            {defaultId === card.id ? s.default : <Change label={s.use} run={() => onDefault(card.id)} undo={() => onDefault(defaultId)} />}
          </Row>
        ))}
      </Group>
      <Change label={s.add} run={onAdd} />
      {!!address.length && (
        <Group label={s.address}>
          <address className="not-italic">
            {address.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </address>
        </Group>
      )}
    </Sheet>
  );
}
