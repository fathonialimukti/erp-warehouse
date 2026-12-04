import { Suspense, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, Html } from "@react-three/drei";
import { useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Button, Modal } from "@heroui/react";
import { AppIcon } from "../components/AppIcon";
import { trpcClient } from "../lib/trpc";
import {
  WarehousesScene as ProceduralWarehousesScene,
  type SceneWarehouse,
} from "../assets/3d-asset/warehouses_scene";

interface AllocationInfo {
  warehouseId: string;
  warehouseName: string | null;
  total: number;
  used: number;
  rate: number;
}

interface SelectedWarehouse {
  id: string;
  name: string | null;
  objectId: string | null;
  allocation: Pick<AllocationInfo, "total" | "used" | "rate">;
}

const MIN_POLAR_ANGLE = Math.PI / 3.2;
const MAX_POLAR_ANGLE = Math.PI / 2 - 0.08;

export function WarehousesScene({
  allocations: allocationsProp,
}: { allocations?: AllocationInfo[] } = {}) {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<SelectedWarehouse | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { data: warehousesData } = useQuery({
    queryKey: ["warehouse.warehouse.list", "dashboard"],
    queryFn: () =>
      trpcClient.warehouse.warehouse.list.query({ page: 1, limit: 100 }),
    staleTime: 60_000,
  });

  // Allocations are passed from the parent (Dashboard) to avoid a duplicate
  // query declaration. Fall back to an empty array while the parent loads.
  const allocations = useMemo(() => allocationsProp ?? [], [allocationsProp]);

  const warehouses = useMemo<SceneWarehouse[]>(
    () =>
      (warehousesData?.data ?? []).map((w) => ({
        id: w.id,
        objectId: w.objectId,
        name: w.name,
      })),
    [warehousesData],
  );

  const allocationById = useMemo(() => {
    const map: Record<string, AllocationInfo> = {};
    allocations.forEach((a) => {
      map[a.warehouseId] = a;
    });
    return map;
  }, [allocations]);

  const handleOpen = (warehouse: SceneWarehouse) => {
    navigate(`/warehouse/${warehouse.id}`);
  };

  const handleInspect = (warehouse: SceneWarehouse) => {
    setSelected({
      id: warehouse.id,
      name: warehouse.name ?? warehouse.objectId,
      objectId: warehouse.objectId,
      allocation: allocationById[warehouse.id] ?? {
        total: 0,
        used: 0,
        rate: 0,
      },
    });
    setModalOpen(true);
  };

  return (
    <section
      style={{ width: "100%", height: "100%" }}
      data-ai-context={JSON.stringify({
        section: "warehouse-dashboard-3d",
        warehouseCount: warehouses.length,
        selectedWarehouse: selected
          ? {
              id: selected.id,
              name: selected.name,
              objectId: selected.objectId,
              allocation: selected.allocation,
            }
          : null,
        interactions: [
          "left click to open detail",
          "right click to inspect allocation",
        ],
      })}
    >
      {/* Sheds are 24 x 60 on a 34 m pitch, and the scene is rotated 180°
          so the dock faces look toward world -Z — the camera sits on that side
          to keep the front-elevation view. */}
      <Canvas
        camera={{ position: [27, 40, -94], fov: 50 }}
        style={{ width: "100%", height: "100%" }}
        // The scene is static: render on interactions/state changes only.
        // Software-WebGL CI runners stay responsive instead of pinning a core
        // on frames that would be identical.
        frameloop="demand"
        // Right click opens the allocation modal — keep the native menu out.
        onContextMenu={(e) => e.preventDefault()}
        shadows={false}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[10, 30, 10]} intensity={1.5} />
        <Suspense
          fallback={
            <Html center>
              <div
                style={{
                  color: "#94a3b8",
                  fontSize: 12,
                  fontFamily: "system-ui",
                }}
              >
                Loading…
              </div>
            </Html>
          }
        >
          <ProceduralWarehousesScene
            warehouses={warehouses}
            onOpenWarehouse={handleOpen}
            onInspectWarehouse={handleInspect}
          />
          <Environment files="/hdri/potsdamer_platz_1k.hdr" />
        </Suspense>
        <OrbitControls
          enablePan={false}
          minPolarAngle={MIN_POLAR_ANGLE}
          maxPolarAngle={MAX_POLAR_ANGLE}
          minDistance={45}
          maxDistance={210}
          target={[0, 0, -4]}
        />
      </Canvas>

      <Modal isOpen={modalOpen} onOpenChange={setModalOpen}>
        <Modal.Backdrop variant="blur">
          <Modal.Container>
            <Modal.Dialog>
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Icon>
                  <AppIcon name="building" className="size-5" />
                </Modal.Icon>
                <Modal.Heading>{selected?.name ?? "—"}</Modal.Heading>
                <p className="mt-0.5 text-sm text-muted">
                  {selected?.objectId}
                </p>
              </Modal.Header>

              <Modal.Body>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">
                      Storage Allocation
                    </span>
                    <span className="text-lg font-bold text-primary">
                      {selected?.allocation.rate ?? 0}%
                    </span>
                  </div>
                  <div
                    style={{
                      background: "#e5e7eb",
                      height: 10,
                      borderRadius: 6,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        background: "#6366f1",
                        height: "100%",
                        width: `${selected?.allocation.rate ?? 0}%`,
                        borderRadius: 6,
                        transition: "width 0.4s ease",
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted">
                    {selected?.allocation.used ?? 0} of{" "}
                    {selected?.allocation.total ?? 0} locations occupied
                  </p>
                </div>
              </Modal.Body>

              <Modal.Footer>
                <Button variant="ghost" onPress={() => setModalOpen(false)}>
                  Close
                </Button>
                <Button
                  variant="secondary"
                  onPress={() => {
                    setModalOpen(false);
                    if (selected) navigate(`/warehouse/${selected.id}/layout`);
                  }}
                >
                  <AppIcon name="cube" className="size-4" />
                  3D Layout
                </Button>
                <Button
                  variant="primary"
                  onPress={() => {
                    setModalOpen(false);
                    if (selected) navigate(`/warehouse/${selected.id}`);
                  }}
                >
                  View Detail
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </section>
  );
}
