import type { Demo } from "@/gallery/demo";
import { Button } from "@/ui/button";
import { ArrowRight, Download, MoreHorizontal, Plus, Trash } from "@/ui/icons";

const VARIANTS = ["default", "primary", "blue", "danger", "ghost", "link"] as const;
const SIZES = ["xs", "sm", "md", "lg"] as const;

const demo: Demo = {
  title: "Button",
  summary: "One face per role, four heights, and the same pressed state everywhere",
  states: [
    {
      id: "variants",
      label: "Variants",
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          {VARIANTS.map((variant) => (
            <Button key={variant} variant={variant}>
              {variant === "default" ? "Default" : variant.charAt(0).toUpperCase() + variant.slice(1)}
            </Button>
          ))}
          <Button disabled>Disabled</Button>
        </div>
      ),
    },
    {
      id: "sizes",
      label: "Sizes: 24, 28, 32, 36",
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          {SIZES.map((size) => (
            <Button key={size} size={size}>
              <Plus />
              New item
            </Button>
          ))}
        </div>
      ),
    },
    {
      id: "icons",
      label: "With a glyph, and a glyph alone",
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">
            Continue
            <ArrowRight />
          </Button>
          <Button>
            <Download />
            Export
          </Button>
          <Button iconOnly aria-label="Add">
            <Plus />
          </Button>
          <Button variant="ghost" iconOnly aria-label="More actions">
            <MoreHorizontal />
          </Button>
          <Button variant="danger" iconOnly aria-label="Delete">
            <Trash />
          </Button>
          <Button round>Capsule</Button>
          <Button variant="primary" iconOnly round aria-label="Add">
            <Plus />
          </Button>
        </div>
      ),
    },
  ],
};

export default demo;
