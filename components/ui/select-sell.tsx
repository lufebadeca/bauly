import { Label } from "./label";
import { Switch } from "./switch";

interface SelectSellProps {
  currentUser?: any;
  userId: string;
  item: any;
  language: string;
  handleSaleToggle: (id: string, venta: boolean) => void;
}

export default function SelectSell({
  currentUser,
  userId,
  item,
  language,
  handleSaleToggle,
}: SelectSellProps) {
  {
    currentUser?.id === userId && (
      <div className="px-4 pb-4">
        <div className="flex items-center justify-between gap-2">
          <Label
            htmlFor={`sale-switch-${item.id}`}
            className="text-sm font-medium"
          >
            {language === "es"
              ? "¿Quieres venderlo?"
              : "Do you want to sell it?"}
          </Label>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-medium ${
                item.venta ? "text-primary" : "text-muted-foreground/70"
              }`}
            >
              {language === "es" ? "No" : "No"}
            </span>
            <Switch
              id={`sale-switch-${item.id}`}
              checked={item.venta || false}
              onCheckedChange={() =>
                handleSaleToggle(item.id, item.venta || false)
              }
              className="data-[state=checked]:bg-accent data-[state=unchecked]:bg-red-500"
            />
            <span
              className={`text-xs font-medium ${
                item.venta ? "text-accent" : "text-muted-foreground/70"
              }`}
            >
              {language === "es" ? "Sí" : "Yes"}
            </span>
          </div>
        </div>
      </div>
    );
  }
}
