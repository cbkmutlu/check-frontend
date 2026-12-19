<template>
   <ContentLoader v-model="isLoading" />
   <v-dialog
      v-if="!isLoading"
      v-model="dialog.show"
      class="max-w-162 select-none"
      @after-leave="reset"
      @keydown.delete="sourceDeleteHandler"
      @keydown.escape="close"
      @keydown.shift.a.prevent="sourceSelectAllHandler">
      <v-card>
         <div
            class="relative flex h-150 cursor-move items-center justify-center overflow-hidden bg-white"
            ref="containerRef"
            @pointerdown="imageDragHandler"
            @wheel="imageZoomHandler">
            <div
               v-bind:style="dimensionStyle"
               class="flex h-128 w-lg items-center justify-center"
               ref="exportRef">
               <img
                  v-bind:src="imageSource"
                  v-bind:style="imageStyle"
                  class="pointer-events-none absolute m-auto origin-center transition-all duration-150"
                  ref="imageRef" />
               <div
                  v-for="(item, index) in sourceData"
                  v-bind:key="index"
                  v-bind:style="{ color: item.color }">
                  <div
                     v-bind:data-index="index"
                     v-bind:style="[
                        item.label_style,
                        {
                           borderColor: item.color === '#FFFFFF' ? 'gray' : 'currentcolor',
                           color: item.color === '#FFFFFF' ? 'gray' : 'currentcolor',
                           borderStyle: sourceSelect.includes(index) ? 'dashed' : 'solid'
                        }
                     ]"
                     class="source-label absolute z-30 flex min-h-12 max-w-24 min-w-12 cursor-pointer items-center justify-center border-2 border-solid border-current bg-white text-center text-2xl font-bold text-current select-none"
                     @click.stop.shift="sourceSelectHandler(index)"
                     @dblclick.stop="(event) => promptHandler(event, index)"
                     @pointerdown.stop="(event) => sourceDragHandler(event, index)">
                     {{ item.text }}
                  </div>
                  <div
                     v-bind:data-index="index"
                     v-bind:style="item.point_style"
                     class="source-point absolute z-20 h-8 w-8 cursor-pointer"
                     @pointerdown.stop="(event) => sourceDragHandler(event, index)" />
                  <div
                     v-bind:data-index="index"
                     v-bind:style="[item.line_style, { borderStyle: sourceSelect.includes(index) ? 'dashed' : 'solid' }]"
                     class="source-line absolute origin-[left_center] border-2 border-current after:absolute after:-top-[0.6rem] after:-right-4 after:border-10 after:border-l-15 after:border-transparent after:border-l-current" />
               </div>
            </div>
            <div
               v-bind:style="dimensionStyle"
               class="absolute z-10 h-128 w-lg border-2 border-dashed border-white outline-[100vw] outline-black/50 transition-all"
               ref="dimensionRef"
               @click="sourceSelectAllHandler(false)"
               @dblclick="sourceAddLastHandler" />
         </div>
         <v-card-actions>
            <v-btn
               v-tooltip:bottom="t('app.imageFill')"
               icon="$imageFill"
               @click="imageResizeHandler(true)" />
            <v-btn
               v-tooltip:bottom="t('app.imageFit')"
               icon="$imageFit"
               @click="imageResizeHandler(false)" />
            <v-btn
               v-tooltip:bottom="t('app.imageRotateLeft')"
               icon="$rotateLeft"
               @click="imageRotateHandler(-90)" />
            <v-btn
               v-tooltip:bottom="t('app.imageRotateRight')"
               icon="$rotateRight"
               @click="imageRotateHandler(90)" />
            <v-btn
               v-tooltip:bottom="t('app.imageRatio')"
               icon
               @click="dimensionRatioHandler()">
               <ToggleIcon
                  v-bind:class="{ 'rotate-90': dimensionPortrait }"
                  v-bind:icon="['$crop11', '$crop75']"
                  v-bind:list="['11', '43']"
                  v-bind:toggle="dimensionRatio" />
            </v-btn>
            <v-btn
               v-tooltip:bottom="dimensionPortrait ? t('app.imageLandscape') : t('app.imagePortrait')"
               icon
               @click="dimensionOrientationHandler()">
               <ToggleIcon
                  v-bind:icon="['$viewportWide', '$viewportTall']"
                  v-bind:toggle="dimensionPortrait" />
            </v-btn>
            <v-menu location="top">
               <template v-slot:activator="{ props: slotProps }">
                  <v-btn
                     v-bind="slotProps"
                     v-tooltip:bottom="t('app.sourceCreate')"
                     density="comfortable"
                     icon="$tagPlus" />
               </template>
               <v-list :lines="false">
                  <v-list-item
                     v-for="item in sourceMenu"
                     v-bind:title="item.text"
                     @click="sourceAddHandler(item.color)">
                     <template v-slot:append>
                        <v-icon
                           v-bind:style="{ color: item.color }"
                           class="rounded-md opacity-100 [&_svg]:stroke-black"
                           icon="$square" />
                     </template>
                  </v-list-item>
               </v-list>
            </v-menu>
            <v-spacer />
            <v-btn
               v-bind:text="t('app.cancel')"
               color="error"
               density="default"
               @click="close" />
            <v-btn
               v-bind:loading="isPending"
               v-bind:text="t('app.save')"
               color="primary"
               density="default"
               variant="tonal"
               @click="exportHandler" />
         </v-card-actions>
      </v-card>
   </v-dialog>
</template>

<script lang="ts" setup>
import ToggleIcon from "@/components/Form/ToggleIcon.vue";
import ContentLoader from "@/components/Layout/Loader/ContentLoader.vue";
import { useProxyFile } from "@/services/FileService";
import { IProcedureImage } from "@/services/ProcedureService";
import html2canvas from "html2canvas";

// hooks
const { t } = useI18n();
const { load, isLoading: dimensionsLoading } = useImageDimensions();
const promptStore = usePromptStore();
const snackbarStore = useSnackbarStore();

// states
const dialog = ref({ ...TDialog });
const moveObject = { startX: 0, startY: 0, offsetTop: 0, offsetLeft: 0 };
const moveItem = ref<boolean | HTMLElement>(false);

const sourceMenu = [
   { text: "Kırmızı", color: "#FF0000" },
   { text: "Turuncu", color: "#FFA500" },
   { text: "Mor", color: "#800080" },
   { text: "Mavi", color: "#0000FF" },
   { text: "Gri", color: "#808080" },
   { text: "Yeşil", color: "#008000" },
   { text: "Koyu Yeşil", color: "#008080" },
   { text: "Kahverengi", color: "#A52A2A" },
   { text: "Siyah", color: "#000000" },
   { text: "Beyaz", color: "#FFFFFF" }
];
const sourceCache = new Map<number, { label: HTMLElement; point: HTMLElement; line: HTMLElement }>();
const sourceData = ref<{ id?: number; color: string; text?: string; label_style?: string; point_style?: string; line_style?: string }[]>([]);
const sourceIndex = ref(-1);
const sourceSelect = ref<number[]>([]);

const dimensionInitial = { width: "512px", height: "512px" };
const dimensionStyle = ref({ ...dimensionInitial });
const dimensionPortrait = ref(false);
const dimensionRatio = ref("11");

const imageInitial = { width: "auto", top: "0", left: "0", transform: "rotate(0deg)" };
const imageStyle = ref({ ...imageInitial });
const imageRotate = ref(0);
const imageSource = ref();
const imageProxy = ref();
const imageId = ref();

const isEnabled = computed(() => !!dialog.value.show && imageProxy.value instanceof Blob === false);
const isRotate = computed(() => imageRotate.value % 180 !== 0);
const isLoading = computed(() => dialog.value.loading || dimensionsLoading.value || isProxyLoading.value);
const isPending = ref(false);

const containerRef = ref<HTMLElement>(null as unknown as HTMLElement);
const exportRef = ref<HTMLElement>(null as unknown as HTMLElement);
const dimensionRef = ref<HTMLElement>(null as unknown as HTMLElement);
const imageRef = ref<HTMLImageElement>(null as unknown as HTMLImageElement);

// services
const { isLoading: isProxyLoading } = useProxyFile({
   enabled: isEnabled,
   params: {
      path: imageProxy
   },
   onSuccess: (data) => {
      imageSource.value = URL.createObjectURL(data);
   }
});

// handlers
const imageZoomHandler = (event: WheelEvent) => {
   event.preventDefault();
   const scale = Math.sign(event.deltaY) < 0 ? 1.5 : 1 / 1.5;
   const offsetX = isRotate.value ? event.offsetY : event.offsetX;
   const offsetY = isRotate.value ? event.offsetX : event.offsetY;
   imageStyle.value.width = `${imageRef.value.width * scale}px`;
   imageStyle.value.left = `${imageRef.value.offsetLeft - (offsetX - imageRef.value.offsetLeft) * (scale - 1)}px`;
   imageStyle.value.top = `${imageRef.value.offsetTop - (offsetY - imageRef.value.offsetTop) * (scale - 1)}px`;
};

const imageDragHandler = (event: PointerEvent) => {
   moveItem.value = true;
   moveObject.startX = event.clientX;
   moveObject.startY = event.clientY;
   moveObject.offsetLeft = imageRef.value.offsetLeft;
   moveObject.offsetTop = imageRef.value.offsetTop;
   imageRef.value.style.transition = "none";
};

const imageRotateHandler = (angle: number) => {
   imageRotate.value = imageRotate.value + angle;
   imageStyle.value.transform = `rotate(${imageRotate.value}deg)`;
};

const imageResizeHandler = (value: boolean) => {
   const dimWidth = dimensionRef.value.offsetWidth;
   const dimHeight = dimensionRef.value.offsetHeight;
   const imgWidth = isRotate.value ? imageRef.value.height : imageRef.value.width;
   const imgHeight = isRotate.value ? imageRef.value.width : imageRef.value.height;
   const axis = Math[value ? "max" : "min"](dimWidth / imgWidth, dimHeight / imgHeight);

   imageStyle.value.width = `${imageRef.value.width * axis}px`;
   imageStyle.value.left = `${(containerRef.value.offsetWidth - imageRef.value.width * axis) / 2}px`;
   imageStyle.value.top = `${(containerRef.value.offsetHeight - imageRef.value.height * axis) / 2}px`;
};

const imageBoundaryHandler = () => {
   const imgWidth = isRotate.value ? imageRef.value.height : imageRef.value.width;
   const imgHeight = isRotate.value ? imageRef.value.width : imageRef.value.height;
   const dimLeft = dimensionRef.value.offsetLeft + (isRotate.value ? (imgWidth - imgHeight) / 2 : 0);
   const dimTop = dimensionRef.value.offsetTop + (isRotate.value ? (imgHeight - imgWidth) / 2 : 0);
   const dimWidth = dimensionRef.value.offsetWidth;
   const dimHeight = dimensionRef.value.offsetHeight;

   const maxLeft = dimLeft + dimWidth - imgWidth;
   const maxTop = dimTop + dimHeight - imgHeight;

   imageStyle.value.left = `${imgWidth > dimWidth ? clamp(imageRef.value.offsetLeft, maxLeft, dimLeft) : clamp(imageRef.value.offsetLeft, dimLeft, maxLeft)}px`;
   imageStyle.value.top = `${imgHeight > dimHeight ? clamp(imageRef.value.offsetTop, maxTop, dimTop) : clamp(imageRef.value.offsetTop, dimTop, maxTop)}px`;
};

const sourceAddHandler = (color: string) => {
   sourceData.value.push({
      color: color,
      text: "",
      label_style: "top: 114px; left: 50px",
      point_style: "top: 114px; left: 50px",
      line_style: "left: 74px; top: 138px"
   });
};

const sourceAddLastHandler = async (event: MouseEvent) => {
   const lastColor = sourceData.value[sourceData.value.length - 1]?.color;
   const lastIndex = sourceData.value.length - 1;
   const containerRec = containerRef.value.getBoundingClientRect();
   const x = event.clientX - containerRec.left;
   const y = event.clientY - containerRec.top;

   if (!lastColor) {
      return;
   }

   sourceData.value.push({
      color: lastColor,
      text: getSourceElement(lastIndex).label.innerText.replace(/\d+/, (num) => (parseInt(num, 10) + 1).toString()),
      label_style: `top: ${y}px; left: ${x}px`,
      point_style: `top: ${y}px; left: ${x}px`,
      line_style: `left: ${x + 24}px; top: ${y + 24}px`
   });
};

const sourceSelectHandler = (index: number) => {
   const find = sourceSelect.value.findIndex((item) => item === index);
   if (find === -1) {
      sourceSelect.value.push(index);
   } else {
      sourceSelect.value.splice(find, 1);
   }
};

const sourceSelectAllHandler = (toggle: boolean = true) => {
   if (toggle) {
      sourceSelect.value = sourceSelect.value.length === sourceData.value.length ? [] : sourceData.value.map((_, index) => index);
   } else {
      sourceSelect.value = [];
   }
};

const sourceDeleteHandler = () => {
   sourceData.value = sourceData.value.filter((_, index) => !sourceSelect.value.includes(index));
   sourceSelect.value = [];
   sourceCache.clear();
};

const sourceDragHandler = (event: PointerEvent, index: number) => {
   moveItem.value = event.target as unknown as HTMLElement;
   sourceIndex.value = index;
   moveObject.startX = event.clientX;
   moveObject.startY = event.clientY;
   moveObject.offsetTop = moveItem.value.offsetTop;
   moveObject.offsetLeft = moveItem.value.offsetLeft;
   getSourceElement(index);
};

const sourceBoundaryHandler = (event: PointerEvent, item: HTMLElement) => {
   const padding = 6;
   const srcWidth = item.offsetWidth;
   const srcHeight = item.offsetHeight;
   const dimLeft = dimensionRef.value.offsetLeft + padding;
   const dimTop = dimensionRef.value.offsetTop + padding;
   const dimWidth = dimensionRef.value.offsetWidth - padding * 2;
   const dimHeight = dimensionRef.value.offsetHeight - padding * 2;

   const maxLeft = dimLeft + dimWidth - srcWidth;
   const maxTop = dimTop + dimHeight - srcHeight;

   item.style.left = `${clamp(moveObject.offsetLeft + (event.clientX - moveObject.startX), dimLeft, maxLeft)}px`;
   item.style.top = `${clamp(moveObject.offsetTop + (event.clientY - moveObject.startY), dimTop, maxTop)}px`;
};

const sourceAngleHandler = () => {
   const { label, point, line } = getSourceElement(sourceIndex.value);
   const x1 = label.offsetLeft + label.offsetWidth / 2;
   const y1 = label.offsetTop + label.offsetHeight / 2;
   const x2 = point.offsetLeft + point.offsetWidth / 2;
   const y2 = point.offsetTop + point.offsetHeight / 2;

   const width = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
   const angle = Math.atan2(y2 - y1, x2 - x1);

   line.style.width = `${width}px`;
   line.style.transform = `rotate(${angle}rad)`;
   line.style.left = `${x1}px`;
   line.style.top = `${y1}px`;

   sourceData.value.map((item, index) => {
      if (index === sourceIndex.value) {
         item.label_style = label.style.cssText;
         item.point_style = point.style.cssText;
         item.line_style = line.style.cssText;
      }
   });
};

const dimensionRatioHandler = (): void => {
   let next: any;
   let size: { width: number; height: number };
   if (dimensionRatio.value === "11") {
      next = "43";
      size = { width: 512, height: 384 };
   } else {
      next = "11";
      size = { width: 512, height: 512 };
   }
   dimensionRatio.value = next;

   const ratioWidth = dimensionPortrait.value ? size.height : size.width;
   const ratioHeight = dimensionPortrait.value ? size.width : size.height;
   dimensionStyle.value.width = `${ratioWidth}px`;
   dimensionStyle.value.height = `${ratioHeight}px`;
};

const dimensionOrientationHandler = () => {
   dimensionPortrait.value = !dimensionPortrait.value;
   dimensionStyle.value.width = `${dimensionRef.value.offsetHeight}px`;
   dimensionStyle.value.height = `${dimensionRef.value.offsetWidth}px`;
};

const mouseMoveHandler = (event: PointerEvent) => {
   if (moveItem.value === true) {
      const maxTop = moveObject.offsetTop + event.clientY - moveObject.startY;
      const maxLeft = moveObject.offsetLeft + event.clientX - moveObject.startX;

      imageStyle.value.top = `${maxTop}px`;
      imageStyle.value.left = `${maxLeft}px`;
   } else if (moveItem.value) {
      sourceBoundaryHandler(event, moveItem.value);
      sourceAngleHandler();
   }
};

const mouseUpHandler = () => {
   if (moveItem.value === true) {
      imageRef.value.style.transition = null as unknown as string;
      imageBoundaryHandler();
   }
   moveItem.value = false;
};

const exportHandler = async () => {
   try {
      isPending.value = true;
      const canvas = await html2canvas(exportRef.value, {
         useCORS: true,
         logging: false,
         allowTaint: false,
         ignoreElements: function (element) {
            if (
               element.contains(exportRef.value) ||
               exportRef.value.contains(element) ||
               exportRef.value === element ||
               element.nodeName == "HEAD" ||
               element.nodeName == "STYLE" ||
               element.nodeName == "META" ||
               element.nodeName == "LINK"
            ) {
               return false;
            } else {
               return true;
            }
         }
      });

      canvas.toBlob((blob) => {
         if (!blob) return;
         dialog.value.resolve({
            thumb: URL.createObjectURL(blob),
            blob: new File([blob], "image.png"),
            image_style: JSON.stringify({
               width: `${imageRef.value.offsetWidth}px`,
               top: imageStyle.value.top,
               left: imageStyle.value.left,
               transform: `rotate(${imageRotate.value % 360}deg)`
            }),
            image_rotate: imageRotate.value % 360,
            dimension_style: JSON.stringify(dimensionStyle.value),
            dimension_portrait: dimensionPortrait.value ? 1 : 0,
            dimension_ratio: dimensionRatio.value,
            source: sourceData.value?.map((item, index) => {
               const { label, point, line } = getSourceElement(index);
               return {
                  id: item.id,
                  color: item.color,
                  text: label.innerText,
                  label_style: JSON.stringify({
                     top: label.style.top,
                     left: label.style.left
                  }),
                  point_style: JSON.stringify({
                     top: point.style.top,
                     left: point.style.left
                  }),
                  line_style: JSON.stringify({
                     top: line.style.top,
                     left: line.style.left,
                     width: line.style.width,
                     transform: line.style.transform
                  })
               };
            })
         });
      });
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      isPending.value = false;
   }
};

const promptHandler = async (event: MouseEvent, index: number) => {
   sourceSelect.value = [];
   try {
      const target = event.target as HTMLElement;
      const confirm = await promptStore.open({
         title: t("app.prompt"),
         prompt: target.innerText,
         onInput: (value: string) => upperCase(value),
         onDelete: async () => {
            sourceSelectHandler(index);
            sourceDeleteHandler();
            promptStore.close();
         }
      });

      if (confirm) {
         target.innerText = promptStore.dialog.prompt;
      }
   } catch (error) {
   } finally {
      promptStore.close();
   }
};

const open = async <T extends IProcedureImage>(item: T) => {
   // console.log(item);
   // item = JSON.parse(JSON.stringify(item));

   await load(getMedia(item.image))
      .then((response) => {
         dialog.value.show = true;

         if (item.image_style) {
            imageStyle.value = JSON.parse(item.image_style);
         } else {
            imageStyle.value.width = `${response.width}px`;
            imageStyle.value.top = `${(600 - response.height) / 2}px`;
            imageStyle.value.left = `${(600 - response.width) / 2}px`;
         }
         imageId.value = item.id;
         imageSource.value = getMedia(item.image);
         imageProxy.value = item.image;
         imageRotate.value = item.image_rotate || 0;
         dimensionStyle.value = item.dimension_style ? { ...JSON.parse(item.dimension_style) } : { ...dimensionInitial };
         dimensionPortrait.value = item.dimension_portrait ? true : false;
         dimensionRatio.value = item.dimension_ratio || "11";
         sourceData.value = (item.source || []).map((source) => {
            return {
               id: source.id,
               color: source.color,
               text: source.text,
               label_style: JSON.parse(source.label_style),
               point_style: JSON.parse(source.point_style),
               line_style: JSON.parse(source.line_style)
            };
         });
      })
      .catch((error) => {
         snackbarStore.error(error);
      });

   return new Promise<T>((resolve, reject) => {
      dialog.value.resolve = resolve;
      dialog.value.reject = reject;
   });
};

const close = () => {
   dialog.value.show = false;
   dialog.value.loading = false;
   dialog.value.resolve(false);
};

const reset = () => {
   dialog.value = { ...TDialog };
   moveItem.value = false;

   imageSource.value = undefined;
   imageProxy.value = undefined;
   imageRotate.value = 0;
   imageStyle.value = { ...imageInitial };

   dimensionStyle.value = { ...dimensionInitial };
   dimensionPortrait.value = false;
   dimensionRatio.value = "11";

   sourceData.value = [];
   sourceIndex.value = -1;
   sourceSelect.value = [];

   sourceCache.clear();
};

const getSourceElement = (index: number) => {
   let cached = sourceCache.get(index);
   if (cached) {
      return cached;
   }

   const label = document.querySelector(`.source-label[data-index="${index}"]`) as HTMLElement;
   const point = document.querySelector(`.source-point[data-index="${index}"]`) as HTMLElement;
   const line = document.querySelector(`.source-line[data-index="${index}"]`) as HTMLElement;

   cached = { label, point, line };
   sourceCache.set(index, cached);
   return cached;
};

defineExpose({ open, close });

onMounted(() => {
   document.addEventListener("pointermove", mouseMoveHandler);
   document.addEventListener("pointerup", mouseUpHandler);
});

onUnmounted(() => {
   document.removeEventListener("pointermove", mouseMoveHandler);
   document.removeEventListener("pointerup", mouseUpHandler);
});
</script>
