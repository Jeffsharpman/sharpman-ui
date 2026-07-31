import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselDots,
} from "./ui/carousel";
import { Card, CardContent } from "./ui/card";

const carouselItems = [
  {
    id: 1,
    title: "Modern Website",
    description: "Responsive and SEO-friendly business website.",
    image: "https://picsum.photos/600/400?random=1",
  },
  {
    id: 2,
    title: "E-Commerce Store",
    description: "Sell products online with a secure checkout.",
    image: "https://picsum.photos/600/400?random=2",
  },
  {
    id: 3,
    title: "Dashboard",
    description: "Manage your business with a custom dashboard.",
    image: "https://picsum.photos/600/400?random=3",
  },
  {
    id: 4,
    title: "Mobile App",
    description: "Cross-platform mobile applications for your brand.",
    image: "https://picsum.photos/600/400?random=4",
  },
];

export function CarouselPage() {
  return (
    <div className="mx-auto w-full max-w-sm py-8">
      <Carousel>
        <CarouselContent>
          {carouselItems.map((item) => (
            <CarouselItem key={item.id}>
              <Card className="overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-52 w-full object-cover"
                />

                <CardContent className="space-y-2 p-4">
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>

        <CarouselPrevious />
        <CarouselNext />
        <CarouselDots />
      </Carousel>
    </div>
  );
}

export default CarouselPage;